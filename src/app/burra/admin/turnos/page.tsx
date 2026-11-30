import type { Metadata } from "next";
import { PantallaSiVisible } from "@/compartido/componentes/PantallaSiVisible";
import { PantallaAdminTurnos } from "@/burra/ui/pantallas/PantallaAdminTurnos";

export const metadata: Metadata = { title: "Conductores y turnos" };

export default function Pagina() {
  // Oculta o visible según src/compartido/rutasVisibles.ts
  return (
    <PantallaSiVisible ruta="/burra/admin/turnos/">
      <PantallaAdminTurnos />
    </PantallaSiVisible>
  );
}
