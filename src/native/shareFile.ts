/**
 * specs/079. La vista web de Android no descarga enlaces: el archivo se escribe en la caché de la app y se abre el menú
 * de compartir para que el jugador elija dónde guardarlo. Devuelve falso si lo cierra sin elegir.
 */
export async function shareTextFile(name: string, text: string): Promise<boolean> {
  const [{ Directory, Encoding, Filesystem }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
  const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
  try {
    await Share.share({ files: [uri] })
    return true
  } catch (error) {
    if (error instanceof Error && /cancel/i.test(error.message)) return false
    throw error
  }
}
