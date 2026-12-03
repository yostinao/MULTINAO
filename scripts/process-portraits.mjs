
import sharp from 'sharp'

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
} from 'node:fs'

import {
  resolve,
  join,
  extname,
  basename,
} from 'node:path'

const sourceDirectory = resolve(
  'assets-source/portraits',
)

const outputDirectory = resolve(
  'apps/web/public/images/characters/my-hero-academia',
)

const dataDirectory = resolve(
  'apps/web/src/features/characters/data',
)

const categoryFiles = [
  'students.ts',
  'pro-heroes.ts',
  'villains.ts',
  'independents.ts',
  'others.ts',
]

const ids = categoryFiles.flatMap((file) => {
  const content = readFileSync(
    join(dataDirectory, file),
    'utf8',
  )

  return Array.from(
    content.matchAll(
      /\bid:\s*['"]([a-z0-9-]+)['"]/g,
    ),
    (match) => match[1],
  )
})

if (
  ids.length !== 100 ||
  new Set(ids).size !== ids.length
) {
  throw new Error('Invalid character catalog')
}

const validIds = new Set(ids)

const validExtensions = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
])

mkdirSync(sourceDirectory, {
  recursive: true,
})

const files = readdirSync(
  sourceDirectory,
  { withFileTypes: true },
).filter((file) => (
  file.isFile() &&
  validExtensions.has(
    extname(file.name).toLowerCase(),
  )
))

const groupedFiles = new Map()

for (const file of files) {
  const id = basename(
    file.name,
    extname(file.name),
  ).toLowerCase()

  if (!groupedFiles.has(id)) {
    groupedFiles.set(id, [])
  }

  groupedFiles.get(id).push(file.name)
}

let processed = 0
let skipped = 0
let failed = 0

const errors = []

const overwrite = process.argv.includes('--force')

for (const [id, names] of groupedFiles) {
  if (!validIds.has(id)) {
    skipped++

    console.log(
      `[SKIP] Unknown character: ${id}`,
    )

    continue
  }

  if (names.length > 1) {
    failed++

    errors.push({
      id,
      error: 'Multiple source images',
    })

    continue
  }

  const input = join(
    sourceDirectory,
    names[0],
  )

  const directory = join(
    outputDirectory,
    id,
  )

  const output = join(
    directory,
    'portrait.webp',
  )

  if (existsSync(output) && !overwrite) {
    skipped++

    console.log(
      `[SKIP] Already exists: ${id}`,
    )

    continue
  }

  try {
    mkdirSync(directory, {
      recursive: true,
    })

    await sharp(input)
      .rotate()
      .resize(400, 400, {
        fit: 'cover',
        position: 'attention',
      })
      .webp({
        quality: 85,
        effort: 6,
      })
      .toFile(output)

    processed++

    console.log(
      `[OK] ${id}/portrait.webp`,
    )
  } catch (error) {
    failed++

    errors.push({
      id,
      error: error.message,
    })
  }
}

console.log('\nMULTINAO - Portrait processing')
console.log('--------------------------------')
console.log(`Source images: ${files.length}`)
console.log(`Processed: ${processed}`)
console.log(`Skipped: ${skipped}`)
console.log(`Failed: ${failed}`)

if (errors.length > 0) {
  console.table(errors)
  process.exitCode = 1
}
