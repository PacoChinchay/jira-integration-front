/**
 * Crea un IntersectionObserver para detectar qué sección del formulario
 * es visible y actualizar el ítem activo en la navegación lateral.
 *
 * @param sections - lista de secciones con su id
 * @param prefix   - prefijo del atributo id del elemento DOM (ej. "sec", "inc", "apr")
 * @param onActive - callback que recibe el id de la sección activa
 */
export function observeSections(
  sections: Array<{ id: string }>,
  prefix: string,
  onActive: (id: string) => void,
): IntersectionObserver {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          onActive(entry.target.id.replace(prefix + '-', ''));
          break;
        }
      }
    },
    { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
  );

  sections.forEach(s => {
    const el = document.getElementById(prefix + '-' + s.id);
    if (el) observer.observe(el);
  });

  return observer;
}
