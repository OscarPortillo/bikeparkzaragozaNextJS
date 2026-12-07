/* eslint-disable @next/next/no-img-element */
/* Logotipo de la pantalla de acceso del panel; versión blanca en tema oscuro. */
export function Logo() {
  return (
    <div className="bp-logo">
      <img
        className="bp-logo__light"
        src="/brand/logo-bikepark.svg"
        alt="BikePark Zaragoza"
        width={180}
        height={162}
      />
      <img
        className="bp-logo__dark"
        src="/brand/logo-bikepark-blanco.svg"
        alt="BikePark Zaragoza"
        width={180}
        height={162}
      />
    </div>
  )
}
