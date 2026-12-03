
import { describe, expect, it } from 'vitest'

import {
  readdirSync,
  readFileSync,
} from 'node:fs'

import {
  join,
  resolve,
} from 'node:path'

const frontendDirectory = resolve(
  process.cwd(),
  'apps/web/src',
)

function getSourceFiles(
  directory: string,
): string[] {
  const entries = readdirSync(
    directory,
    { withFileTypes: true },
  )

  return entries.flatMap((entry) => {
    const path = join(
      directory,
      entry.name,
    )

    if (entry.isDirectory()) {
      return getSourceFiles(path)
    }

    if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      return [path]
    }

    return []
  })
}

const sourceFiles = getSourceFiles(
  frontendDirectory,
)

describe('Aislamiento del frontend', () => {
  it('Existen archivos de código para inspeccionar', () => {
    expect(sourceFiles.length).toBeGreaterThan(0)
  })

  it('El frontend no importa directamente el backend', () => {
    for (const file of sourceFiles) {
      const content = readFileSync(file, 'utf8')

      expect(content, file).not.toMatch(
        /(?:from\s*|import\s*\(\s*)['"][^'"]*(?:apps\/server|server\/src|@multinao\/server)[^'"]*['"]/,
      )
    }
  })

  it('El frontend no utiliza el catálogo privado', () => {
    for (const file of sourceFiles) {
      const content = readFileSync(file, 'utf8')

      expect(content, file).not.toMatch(
        /\b(?:MHA_EVALUATIONS|CLASS_1A_EVALUATIONS|OTHER_STUDENT_EVALUATIONS|PRO_HERO_EVALUATIONS|VILLAIN_EVALUATIONS|INDEPENDENT_EVALUATIONS|OTHER_CHARACTER_EVALUATIONS)\b/,
      )
    }
  })

  it('El frontend no utiliza funciones de evaluación privada', () => {
    for (const file of sourceFiles) {
      const content = readFileSync(file, 'utf8')

      expect(content, file).not.toMatch(
        /\b(?:requireCharacterStats|getCharacterStats|getCharacterEvaluation|getCharacterEvaluationNotes|createCharacterEvaluation)\b/,
      )
    }
  })
})
