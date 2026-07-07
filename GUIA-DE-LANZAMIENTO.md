# Guía de lanzamiento — ImpuestosAlDía

Tiempo total estimado: 1 a 2 horas. Costo hoy: $0.

---

## PASO 1 · Publicar la app en internet (30 min, gratis)

1. Crea una cuenta gratis en **github.com** (si no tienes).
2. Crea un repositorio nuevo llamado `impuestos-al-dia` y sube TODOS los archivos
   de esta carpeta (botón "uploading an existing file" sirve; arrastra la carpeta).
3. Crea una cuenta gratis en **vercel.com** usando el botón "Continue with GitHub".
4. En Vercel: **Add New → Project → Import** el repositorio `impuestos-al-dia`.
   Vercel detecta Vite solo. Clic en **Deploy**.
5. En 2 minutos tendrás tu link: `https://impuestos-al-dia.vercel.app`.
   ¡Ese link ya se puede compartir por WhatsApp!

### Dominio propio (opcional, recomendado, ~$40.000–60.000/año)
- Compra `impuestosaldia.com.co` (o similar) en un registrador como GoDaddy,
  Namecheap o cualquiera .CO.
- En Vercel: Settings → Domains → agrega el dominio y sigue las instrucciones
  (copiar 2 registros DNS). Listo en minutos.

### Cómo se "instala" en el celular (PWA)
La app ya trae manifest e íconos. Quien abra el link en Android verá
"Agregar a pantalla de inicio" y le queda como una app con tu ícono.
En iPhone: Compartir → "Agregar a pantalla de inicio".

---

## PASO 2 · Conectar los pagos a tu Nequi (1 hora)

### Opción A — Para empezar HOY (manual)
1. Abre tu app **Nequi → Programa Negocios** y activa tu perfil de negocio
   (te da un QR y un link de cobro con tu nombre comercial).
2. En el archivo `src/App.jsx` busca el texto `wa.me/573000000000` y reemplaza
   el número por TU número de WhatsApp con indicativo 57 (ej: `wa.me/573101234567`).
3. Flujo de venta: el cliente toca "Activar Pro por WhatsApp" → te escribe →
   le mandas tu QR/link de Nequi → confirma el pago → lo activas.

### Opción B — Pagos automáticos (antes del 12 de agosto)
1. Regístrate en **wompi.co** (pasarela de Bancolombia) o **bold.co**.
   Requisitos: cédula, RUT y una cuenta Bancolombia o Nequi para dispersión.
2. Crea un **link de pago** de $59.900 recurrente mensual (Wompi acepta
   Nequi, PSE, Bancolombia y tarjetas). Comisión aprox. 2,65%–3,4% + IVA.
3. Pega ese link en el botón del plan Pro en `src/App.jsx` (reemplaza el
   `onClick` del botón por `<a href="TU_LINK_WOMPI">`).
4. Cada venta cae automáticamente a tu cuenta en 1 día hábil.

⚠ IMPORTANTE: los datos de tus cuentas, claves y credenciales los ingresas
solo TÚ, directamente en Nequi/Wompi/Vercel. No los compartas con nadie
ni los pegues en ninguna app o chat.

---

## PASO 3 · Subirla a Google Play (opcional, semana 2)

El link web ya funciona para promocionar. Para estar en la Play Store:
1. Cuenta de desarrollador Google Play: USD $25 (pago único) en
   play.google.com/console.
2. Empaqueta la web como app con **PWABuilder.com**: pegas tu URL de Vercel,
   descarga el paquete Android (TWA) listo para subir.
3. Sube el paquete, completa la ficha (nombre, descripción, capturas) y espera
   la revisión (3–7 días).
App Store de Apple: déjala para cuando factures (USD $99/año + revisión lenta).

---

## PASO 4 · Antes de la primera pauta (lista legal mínima)

- [ ] Inscríbete o actualiza TU RUT con la actividad económica correcta.
- [ ] Agrega en la app una página de Términos y Política de Datos
      (Ley 1581 de 2012) — obligatoria si guardas datos de usuarios.
- [ ] Quita los testimonios de ejemplo hasta tener reales.
- [ ] Valida los textos de deducciones con un contador titulado.
- [ ] Factura electrónicamente tus ventas desde la primera.

---

## PASO 5 · Encender la promoción

1. WhatsApp Business (gratis): perfil de negocio, catálogo con el plan Pro,
   respuestas rápidas con los mensajes que ya tienes.
2. Comparte el link en 20 grupos + estados diarios con cuenta regresiva.
3. Meta Ads desde $20.000/día apuntando a intereses "DIAN, declaración de
   renta, impuestos Colombia" → el link de Vercel como destino.
4. Alianza contadores: plan Firmas gratis 3 meses + 20% de comisión recurrente.

¡Éxitos! 🚀
