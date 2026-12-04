# Jugar en el celular desde la red de casa

`specs/057`. El juego se sirve desde el PC solo en la red de casa, con HTTPS. Sin HTTPS el teléfono no deja instalarlo ni jugar sin conexión. El certificado lo firma una **autoridad de casa** creada para este proyecto. Cada teléfono la instala una vez, y desde entonces no sale ningún aviso de seguridad.

## En el PC

```powershell
npm run movil
```

El comando hace esto:

1. **Busca OpenSSL**: usa el que trae Git para Windows.
2. **Prepara los certificados**: si faltan, crea la autoridad de casa y el certificado del PC en `%LOCALAPPDATA%\battle-cats-web\https\`, fuera del repositorio. La clave privada de la autoridad nunca sale de esa carpeta.
3. **Construye y sirve**: construye el juego y lo sirve en el puerto 4173.
4. **Imprime dos direcciones**:

```text
Juego:       https://192.168.1.5:4173/
Certificado: https://192.168.1.5:4173/certificado-casa.crt
```

Si el PC tiene varias redes y elige la que no es, fuerza la IP:

```powershell
$env:BC_LAN_IP = '192.168.1.5'; npm run movil
```

### Una dirección fija

El navegador guarda la partida y la app instalada **por dirección**. Si cambia la IP del PC, el teléfono lo trata como otro sitio: aparece una partida vacía y hace falta otro icono. Para evitarlo:

- **Reserva la IP del PC en el router.** Se llama «reserva DHCP» o «IP estática»: el PC recibe siempre la misma.
- **Si cambia**, `npm run movil` avisa con `⚠ La IP cambió…` y rehace el certificado.

### Firewall de Windows

La primera vez, Windows puede preguntar si Node.js puede usar la red. Permítelo solo en **redes privadas**. Si el teléfono no carga la página, revisa en *Seguridad de Windows › Firewall › Permitir una aplicación* que Node.js esté marcado en «Privada».

## En cada teléfono (una sola vez)

### Android (Chrome)

1. **Descarga el certificado.** Abre la dirección «Certificado» en Chrome. Saldrá un aviso de conexión no privada, que solo aparece esta vez: toca *Configuración avanzada › Acceder* y se descarga `certificado-casa.crt`.
2. **Instálalo.** Ve a **Ajustes › Seguridad y privacidad › Más ajustes de seguridad › Cifrado y credenciales › Instalar un certificado › Certificado de CA**. Toca *Instalar de todos modos* y elige el archivo descargado.
   - El camino cambia un poco según la marca; busca «certificado de CA» en Ajustes.
3. **Abre el juego.** Cierra Chrome del todo y abre la dirección «Juego»: ya no hay aviso.
4. **Instálalo.** En el juego, ve a **Configuración › Instalar juego**.

### iPhone (Safari)

1. **Descarga el perfil.** Abre la dirección «Certificado» en **Safari**. Si sale un aviso, toca *Mostrar detalles › visitar este sitio web*. Después, *Permitir* descargar el perfil de configuración.
2. **Instálalo.** Ve a **Ajustes › General › VPN y gestión de dispositivos**, elige «Battle Cats Web - CA de casa» y toca *Instalar*.
3. **Confía en él. Este paso es imprescindible.** Ve a **Ajustes › General › Información › Ajustes de confianza de certificados** y activa «Battle Cats Web - CA de casa». Sin esto, el iPhone no guarda el juego para usarlo sin red.
4. **Ábrelo e instálalo.** Abre la dirección «Juego» en Safari, toca **Compartir › Añadir a pantalla de inicio › Añadir** y ábrelo desde el icono.

## Después

- **Sin red:** el juego instalado se juega fuera de casa y con el PC apagado.
- **Versiones nuevas:** llegan cuando el teléfono abre el juego estando en casa con `npm run movil` en marcha. Sale «Nueva versión lista»; con «Actualizar» se aplica sin perder la partida.
- **Certificado del PC:** dura 800 días. `npm run movil` lo renueva solo 30 días antes, y no hace falta tocar los teléfonos porque la autoridad sigue siendo la misma.
- **Autoridad de casa:** si borras la carpeta `%LOCALAPPDATA%\battle-cats-web\https\`, se crea una autoridad nueva y hay que repetir los pasos en cada teléfono.
- **Para retirarla de un teléfono:**
  - En Android: *Cifrado y credenciales › Credenciales de usuario*.
  - En iPhone: *VPN y gestión de dispositivos › Eliminar perfil*.
