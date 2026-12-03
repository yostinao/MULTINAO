
import {
  existsSync,
  readFileSync,
} from 'node:fs'

import { resolve, join } from 'node:path'

const dataDirectory = resolve(
  'apps/web/src/features/characters/data',
)

const imageDirectory = resolve(
  'apps/web/public/images/characters/my-hero-academia',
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

let portraits = 0
let renders = 0
let complete = 0

const missing = []

for (const id of ids) {
  const directory = join(imageDirectory, id)

  const hasPortrait = existsSync(
    join(directory, 'portrait.webp'),
  )

  const hasRender = existsSync(
    join(directory, 'render.webp'),
  )

  if (hasPortrait) portraits++
  if (hasRender) renders++

  if (hasPortrait && hasRender) {
    complete++
  } else {
    missing.push({
      id,
      portrait: hasPortrait ? 'OK' : 'MISSING',
      render: hasRender ? 'OK' : 'MISSING',
    })
  }
}

const total = ids.length * 2
const available = portraits + renders
const percentage = (
  available / total * 100
).toFixed(1)

console.log('\nMULTINAO - Image progress')
console.log('--------------------------------------')
console.log(`Portraits: ${portraits}/${ids.length}`)
console.log(`Renders: ${renders}/${ids.length}`)
console.log(`Complete characters: ${complete}/${ids.length}`)
console.log(`Total images: ${available}/${total}`)
console.log(`Progress: ${percentage}%`)

if (missing.length > 0) {
  console.log('\nMissing images:')
  console.table(missing)
} else {
  console.log('\nAll character images are available.')
}
