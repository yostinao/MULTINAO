
import { test, expect } from '@playwright/test'

test('Resultados muestra una victoria', async ({ page }) => {
  await page.goto(
    '/dev/results?mode=cpu&outcome=victory',
  )

  await expect(
    page.getByRole('heading', {
      name: '¡VICTORIA!',
      exact: true,
    }),
  ).toBeVisible()

  await expect(
    page.getByRole('heading', {
      name: 'Comparación de atributos',
    }),
  ).toBeVisible()
})

test('Resultados permite visualizar una derrota', async ({ page }) => {
  await page.goto('/dev/results?mode=cpu')

  await page.getByLabel(
    'Simular resultado:',
  ).selectOption('defeat')

  await expect(
    page.getByRole('heading', {
      name: 'DERROTA',
      exact: true,
    }),
  ).toBeVisible()
})

test('Resultados permite visualizar un empate', async ({ page }) => {
  await page.goto(
    '/dev/results?mode=cpu&outcome=draw',
  )

  await expect(
    page.getByRole('heading', {
      name: 'EMPATE',
      exact: true,
    }),
  ).toBeVisible()
})

test('Resultados muestra los siete atributos', async ({ page }) => {
  await page.goto('/dev/results?mode=cpu')

  await expect(
    page.locator('tbody tr'),
  ).toHaveCount(7)
})

test('Resultados muestra cuatro jugadores', async ({ page }) => {
  await page.goto(
    '/dev/results?mode=online&format=ffa4',
  )

  await expect(
    page.getByRole('heading', {
      name: 'Jugador 4',
      exact: true,
    }),
  ).toBeVisible()
})

test('Resultados permite solicitar una revancha', async ({ page }) => {
  await page.goto('/dev/results?mode=cpu')

  await page.getByRole('link', {
    name: 'Revancha',
  }).click()

  await expect(page).toHaveURL(/\/dev\/build\?/)
})
