
import {
  mkdirSync,
  readFileSync,
  existsSync,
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

const ids = []

for (const file of categoryFiles) {
  const content = readFileSync(
    join(dataDirectory, file),
    'utf8',
  )

  const matches = content.matchAll(
    /\bid:\s*['"]([a-z0-9-]+)['"]/g,
  )

  for (const match of matches) {
    ids.push(match[1])
  }
}

if (ids.length !== 100) {
  throw new Error(
    `Expected 100 characters, found ${ids.length}`,
  )
}

if (new Set(ids).size !== ids.length) {
  throw new Error('Duplicate character identifiers')
}

let created = 0
let existing = 0

for (const id of ids) {
  const directory = join(imageDirectory, id)

  if (existsSync(directory)) {
    existing++
  } else {
    mkdirSync(directory, { recursive: true })
    created++
  }
}

console.log('\nMULTINAO - Character image directories')
console.log('--------------------------------------')
console.log(`Characters: ${ids.length}`)
console.log(`Created directories: ${created}`)
console.log(`Existing directories: ${existing}`)
console.log(`Total directories prepared: ${created + existing}`)
console.log('\nCompleted successfully.')
