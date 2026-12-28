# WhatsApp comercial de Bustelo Herrería

El número comercial está pendiente de confirmación. Mientras esté vacío, el botón **Ver mensaje** permite revisar la consulta en el catálogo y abrir un correo al taller con el texto preparado. El correo también está disponible para quien prefiera escribir directamente.

Para habilitar WhatsApp, configurá `VITE_WHATSAPP_COMERCIAL` con el número comercial confirmado en formato internacional, solo dígitos, con código de país. El número de línea fija del sitio se configura por separado. La variable es pública porque forma parte del enlace de contacto.

- Para probar localmente, podés definir la variable en `.env.local` y reiniciar `npm run dev`. Dejala sin definir para probar la vista previa.
- Para una compilación, definí la variable en el entorno donde se ejecuta Vite. Volvé a compilar al cambiarla.
- En desarrollo y en una revisión del cliente que incluye catálogo, el formulario está en `/catalogo#presupuesto`. La disponibilidad del catálogo en producción sigue dependiendo de la publicación de trabajos autorizados.
