
import { test, expect } from '@playwright/test'

test('Build muestra sus siete atributos', async ({ page }) => {
  await page.goto('/dev/build?mode=cpu')

  await expect(
    page.getByRole('heading', {
      name: 'BUILD',
      exact: true,
    }),
  ).toBeVisible()

  await expect(
    page.getByRole('button', {
      name: /: Seleccionar$/,
    }),
  ).toHaveCount(7)
})

test('Build permite asignar y bloquear atributos', async ({ page }) => {
  await page.goto('/dev/build?mode=cpu')

  await page.getByRole('button', {
    name: 'Fuerza: Seleccionar',
    exact: true,
  }).click()

  await expect(
    page.getByRole('button', {
      name: /^Fuerza:/,
    }).first(),
  ).toBeDisabled()

  await expect(
    page.getByRole('button', {
      name: /: Seleccionar$/,
    }),
  ).toHaveCount(6)
})

test('Build limita los rerolls disponibles', async ({ page }) => {
  await page.goto('/dev/build?mode=cpu')

  const reroll = page.getByRole('button', {
    name: /Reroll/,
  })

  await reroll.click()
  await expect(reroll).toContainText('1/2')

  await reroll.click()
  await expect(reroll).toContainText('0/2')
  await expect(reroll).toBeDisabled()
})

test('Build permite completar los siete atributos', async ({ page }) => {
  await page.goto('/dev/build?mode=cpu')

  for (let index = 0; index < 7; index++) {
    await page.getByRole('button', {
      name: /: Seleccionar$/,
    }).first().click()
  }

  await expect(
    page.getByRole('heading', {
      name: 'Build completada',
    }),
  ).toBeVisible()

  await expect(
    page.getByRole('button', {
      name: /: Seleccionar$/,
    }),
  ).toHaveCount(0)
})

test('Build muestra cuatro jugadores', async ({ page }) => {
  await page.goto(
    '/dev/build?mode=online&format=ffa4',
  )

  await expect(
    page.getByRole('heading', {
      name: 'Jugador 4',
      exact: true,
    }),
  ).toBeVisible()
})
