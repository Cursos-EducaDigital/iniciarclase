EDUCA DIGITAL — INICIARCLASE.COM
================================

ARCHIVOS
- index.html: página pública con logo y botón INGRESAR.
- admin.html: panel para cambiar el enlace de Jitsi.
- css.css: estilos.
- js.js: lógica de lectura y actualización.
- redirect.json: destino de la sala.
- logo.png: utiliza el logo.png oficial que ya tienes en la raíz del repositorio.

ANTES DE SUBIR
1. Abre js.js.
2. Reemplaza TU_USUARIO_DE_GITHUB por el nombre de tu usuario u organización de GitHub.
3. Comprueba que GITHUB_REPO sea exactamente "iniciarclase" y que la rama sea "main".
4. Conserva tu logo.png oficial en la misma carpeta que index.html.

CONFIGURAR EL REPOSITORIO
- Sube todos los archivos a la raíz de la rama main.
- Activa GitHub Pages desde Settings > Pages > Deploy from a branch > main > /(root).
- Configura el dominio personalizado en GitHub Pages y los DNS en Spaceship.

CONFIGURAR EL TOKEN PARA ADMIN
1. En GitHub, crea un Fine-grained personal access token.
2. Limítalo al repositorio iniciarclase.
3. Otorga únicamente Contents: Read and write.
4. Si GitHub exige aprobación de la organización, completa ese proceso.
5. Abre admin.html y pega el token en el campo correspondiente cuando vayas a guardar.
6. El token no se almacena en el sitio ni se escribe en archivos. No compartas el token.

IMPORTANTE SOBRE SEGURIDAD
- No pongas el token en js.js, HTML, CSS ni redirect.json.
- Protege el acceso a admin.html: su dirección no es una contraseña. Cualquier persona que obtenga un token válido con permisos sobre el repositorio podría modificar el enlace.
- Usa un token con acceso exclusivo a este repositorio y revócalo si sospechas que se expuso.
- El enlace se valida para aceptar únicamente HTTPS en meet.jit.si.
- GitHub Pages puede tardar un poco en publicar el redirect.json actualizado; el navegador consulta el archivo sin caché, pero la publicación/CDN puede tener demora.

NOTA
GitHub Pages debe estar publicado desde un repositorio compatible con tu plan. Si el repositorio es público, el contenido de estos archivos también será público.
