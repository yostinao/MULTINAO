import { test, expect } from '@playwright/test'

const attributes = ['Fuerza','Velocidad','Resistencia','Inteligencia','Combate','Quirk','Control del quirk']

test('Dos navegadores crean y completan una partida real', async ({ page: host, browser }) => {
  test.setTimeout(90000)
  const guestContext = await browser.newContext()
  const guest = await guestContext.newPage()
  try {
    await host.goto('/jugar/build')
    await host.getByRole('button', { name: /Multijugador/ }).click()
    await host.getByLabel('Tu nombre').fill('Host E2E')
    await host.getByRole('button', { name: 'Crear sala', exact: true }).click()
    await expect(host).toHaveURL(/\/sala\/[A-Z2-9]{6}$/)
    await expect(host.getByText('Conectado', { exact: true })).toBeVisible()
    await guest.goto(host.url())
    await guest.getByLabel('Tu nombre').fill('Guest E2E')
    await guest.getByRole('button', { name: 'Entrar a la sala' }).click()
    await expect(guest.getByText('Conectado', { exact: true })).toBeVisible()
    await expect(host.getByRole('heading', { name: 'Guest E2E' })).toBeVisible()
    await host.getByRole('button', { name: 'Estoy listo' }).click()
    await guest.getByRole('button', { name: 'Estoy listo' }).click()
    await host.getByRole('button', { name: 'Iniciar partida' }).click()
    for (let i = 0; i < attributes.length; i++) {
      const label = `${attributes[i]}: Seleccionar`
      await expect(host.getByRole('button', {name: label, exact:true})).toBeEnabled()
      await expect(guest.getByRole('button', {name: label, exact:true})).toBeEnabled()
      await host.getByRole('button', {name: label, exact:true}).click()
      await guest.getByRole('button', {name: label, exact:true}).click()
      if (i === 1) {
        // A reload reconnects with the same session instead of creating another player.
        await guest.reload()
        await expect(guest.getByText('Conectado', {exact:true})).toBeVisible()
      }
    }
    await expect(host.getByRole('heading', {name:/¡Victoria!|Empate|Derrota/})).toBeVisible()
    await expect(guest.getByRole('heading', {name:/¡Victoria!|Empate|Derrota/})).toBeVisible()
    await expect(host.getByRole('heading', {name:'Comparación de atributos'})).toBeVisible()
    await host.getByRole('button', {name:'Volver a la sala'}).click()
    await expect(guest.getByRole('heading', {name:/Sala privada/})).toBeVisible()
    await guest.getByRole('button', {name:'Abandonar sala'}).click()
    await expect(host.getByRole('heading',{name:'Guest E2E'})).toHaveCount(0)
    await host.getByRole('button', {name:'Abandonar sala'}).click()
  } finally { await guestContext.close() }
})

test('El API rechaza tokens ajenos y no permite sobreocupar una sala', async ({ request }) => {
  const base='http://127.0.0.1:8787/api/rooms'
  const create=await request.post(`${base}/create`,{data:{username:'Host API',settings:{universeId:'my-hero-academia',gameId:'build',format:'1v1',rules:'standard',rounds:7,roundTime:30,rerolls:2}}})
  expect(create.status()).toBe(201)
  const host=await create.json();const code=host.room.code
  const joins=await Promise.all(['Guest A','Guest B'].map(username=>request.post(`${base}/join`,{data:{username,code}})))
  expect(joins.map(r=>r.status()).sort()).toEqual([201,409])
  expect((await request.get(`${base}/${code}/state`,{headers:{Authorization:'Bearer invalid'}})).status()).toBe(401)
  const state=await request.get(`${base}/${code}/state`,{headers:{Authorization:`Bearer ${host.sessionToken}`}})
  expect(state.status()).toBe(200)
  const json=await state.json()
  expect(json.room.participants).toHaveLength(2)
  expect(json.room).not.toHaveProperty('sessions')
  await expect(await request.post(`${base}/${code}/command`,{headers:{Authorization:`Bearer ${host.sessionToken}`},data:{type:'close'}})).toBeOK()
})
