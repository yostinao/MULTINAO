
export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/health') {
      return Response.json({
        success: true,
        project: 'MULTINAO',
        version: '0.1.0',
        status: 'online',
        message: 'Servidor funcionando correctamente'
      })
    }

    return Response.json(
      {
        success: false,
        message: 'Ruta no encontrada'
      },
      {
        status: 404
      }
    )
  }
}
