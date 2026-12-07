import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TermsModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onAccept: () => void;
}

export function TermsModal({ isOpen, onOpenChange, onAccept }: TermsModalProps) {
    const handleAccept = () => {
        onAccept();
        onOpenChange(false);
    };
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl h-[80vh] bg-[#0A0A0A] border-zinc-800/50 text-zinc-300 p-0 overflow-hidden flex flex-col shadow-2xl">
                <div className="p-6 pb-2 shrink-0 border-b border-zinc-900/50">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-medium tracking-tight text-white/90">
                            Términos y Condiciones de Venta, Uso y Sistema de Cuotas
                        </DialogTitle>
                    </DialogHeader>
                </div>

                <ScrollArea className="flex-1 p-6 pt-4">
                    <div className="space-y-8 text-sm leading-relaxed text-zinc-400 pr-4 font-light">
                        {/* Header Section */}
                        <div className="space-y-4">
                            <p className="text-zinc-500 text-xs uppercase tracking-wider">Vigencia: A partir del 01 de Enero de 2025</p>
                            <p className="text-zinc-500 text-[10px] uppercase tracking-wider">Última actualización: 10 de marzo de 2025</p>
                            <div className="bg-zinc-900/30 p-4 rounded-xl border border-white/5">
                                <p className="text-zinc-300">
                                    <span className="font-medium text-zinc-200">Aviso Importante:</span> Al hacer clic en "Aceptar" o al comprar cualquier producto en ravehublatam.com, usted acepta vincularse jurídicamente por estas condiciones, las cuales incluyen de manera integral las políticas de reembolso, mora y retracto detalladas a continuación.
                                </p>
                            </div>
                        </div>

                        {/* Title I */}
                        <section className="space-y-4">
                            <h3 className="text-base font-medium text-white/80 border-b border-zinc-800 pb-2">Título I: Aspectos Generales y Mandato</h3>

                            <div className="space-y-2">
                                <h4 className="font-medium text-zinc-200">Artículo 1: Intermediación y Mandato</h4>
                                <p>Ravehub Latam ("Ravehub") opera esta plataforma en calidad de mandatario mercantil con representación de los Organizadores, Productoras y Promotores de eventos ("El Organizador").</p>
                                <ul className="list-disc pl-5 space-y-1 marker:text-zinc-600">
                                    <li><span className="text-zinc-300">1.1.</span> Ravehub no es el organizador, productor, ni responsable de la ejecución del evento. Su rol se limita estrictamente a la comercialización y distribución de tickets y recaudación de fondos por cuenta y orden del Organizador.</li>
                                    <li><span className="text-zinc-300">1.2.</span> Cualquier reclamo relacionado con la seguridad, producción, visibilidad, acústica, o suspensión del evento es responsabilidad exclusiva del Organizador, cuyos datos legales se informan en el proceso de compra.</li>
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-medium text-zinc-200">Artículo 2: Exclusión del Derecho a Retracto</h4>
                                <p>De conformidad con lo dispuesto en el Artículo 3 bis letra b) de la Ley N° 19.496 (y legislaciones homologables en LatAm sobre comercio electrónico de espectáculos), se declara que las compras de tickets realizadas en Ravehub no están sujetas al derecho de retracto.</p>
                                <ul className="list-disc pl-5 space-y-1 marker:text-zinc-600">
                                    <li><span className="text-zinc-300">2.1.</span> El Usuario no podrá anular la compra, desistir del contrato ni solicitar devolución de dinero por arrepentimiento una vez confirmado el pago, sea este total o parcial (cuotas).</li>
                                </ul>
                            </div>
                        </section>

                        {/* Title II */}
                        <section className="space-y-4">
                            <h3 className="text-base font-medium text-white/80 border-b border-zinc-800 pb-2">Título II: Sistema de Venta en Cuotas ("Abono Ravehub")</h3>

                            <div className="space-y-2">
                                <h4 className="font-medium text-zinc-200">Artículo 3: Naturaleza de la Venta en Cuotas</h4>
                                <p>La modalidad de pago fraccionado ofrecida por Ravehub no constituye un crédito de consumo bancario, sino una "Reserva de Cupo Condicional".</p>
                                <ul className="list-disc pl-5 space-y-1 marker:text-zinc-600">
                                    <li><span className="text-zinc-300">3.1. Reserva de Dominio:</span> El Ticket (derecho de acceso) permanece en propiedad del Organizador/Ravehub hasta el pago íntegro (100%) del precio acordado. No se emitirán códigos QR ni e-tickets válidos hasta la cancelación total de la deuda.</li>
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-medium text-zinc-200">Artículo 4: Pagos y Plazos</h4>
                                <ul className="list-disc pl-5 space-y-1 marker:text-zinc-600">
                                    <li><span className="text-zinc-300">4.1. Cuota Inicial (Pie):</span> El Usuario deberá pagar una cuota inicial no reembolsable que incluye el 100% del Cargo por Servicio más un porcentaje del valor del ticket, salvo lo dispuesto en el Artículo 10.3.</li>
                                    <li><span className="text-zinc-300">4.2. Calendario de Pagos:</span> Es obligación esencial del Usuario cumplir con las fechas de pago estipuladas en su panel de usuario. El seguimiento es responsabilidad exclusiva del comprador.</li>
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-medium text-zinc-200">Artículo 5: Tarifas Regulares, Cuotas y Beneficios Externos</h4>
                                <ul className="list-disc pl-5 space-y-1 marker:text-zinc-600">
                                    <li><span className="text-zinc-300">5.1. Tarifa regular y comisión de ticketera:</span> Ravehub comercializa los tickets tomando como referencia la tarifa regular informada para la fase de venta correspondiente. En algunos eventos, Ravehub puede ofrecer entradas a esa misma tarifa regular sin añadir comisión de ticketera; por esta razón, el precio final publicado en Ravehub puede ser inferior al precio ofrecido en otros canales que sí incorporen dicha comisión. Cuando esta condición aplique, se reflejará en el precio mostrado durante la compra.</li>
                                    <li><span className="text-zinc-300">5.2. Pago en cuotas sin intereses:</span> El pago en cuotas ofrecido por Ravehub no incorpora intereses financieros sobre el precio regular. Sin perjuicio de lo anterior, los pagos realizados fuera de plazo pueden estar sujetos a las medidas, recargos o penalidades por mora indicados en estos términos y condiciones.</li>
                                    <li><span className="text-zinc-300">5.3. Descuentos de terceros:</span> Ravehub opera de forma independiente de bancos, emisores de tarjetas y otras entidades. Por ello, los descuentos, promociones, cuotas sin interés o beneficios que dichas entidades ofrezcan no se aplican automáticamente a las compras realizadas en Ravehub, salvo que se anuncien expresamente en la plataforma.</li>
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-medium text-zinc-200">Artículo 6: Mora, Actualización de Precio y Abandono (Cláusula Especial)</h4>
                                <p>Para proteger la integridad del inventario de tickets y compensar el bloqueo de stock, se establecen las siguientes consecuencias escalonadas en caso de impago:</p>

                                <div className="mt-2 space-y-4 pl-4 border-l border-zinc-800">
                                    <div>
                                        <p className="text-zinc-300 mb-1">6.1. Mora y Pérdida del Precio Congelado (Regla de las 24 Horas)</p>
                                        <p className="text-zinc-500">Si el Usuario no realiza el pago de una cuota en la fecha pactada, dispondrá de un plazo de gracia de veinticuatro (24) horas para regularizar su situación manteniendo el precio original. Si vencido este plazo el pago no se ha acreditado, el Usuario perderá el beneficio del precio promocional.</p>
                                        <p className="text-zinc-500 mt-1 italic">Consecuencia: El saldo pendiente se recalculará al valor de la fase de venta vigente.</p>
                                    </div>

                                    <div>
                                        <p className="text-zinc-300 mb-1">6.2. Plazo Final de Regularización (Regla de los 5 Días)</p>
                                        <p className="text-zinc-500">Una vez actualizado el precio, el Usuario dispondrá de un plazo final de cinco (5) días corridos para abonar el nuevo saldo ajustado.</p>
                                    </div>

                                    <div>
                                        <p className="text-zinc-300 mb-1">6.3. Presunción de Desistimiento y Daño Patrimonial</p>
                                        <p className="text-zinc-500">Si transcurridos los cinco (5) días el Usuario no ha completado el pago, se asumirá que desiste de la compra. El Usuario reconoce que su incumplimiento genera un daño patrimonial directo a Ravehub (bloqueo de stock, gastos administrativos y lucro cesante).</p>
                                    </div>

                                    <div>
                                        <p className="text-zinc-300 mb-1">6.4. Ejecución de la Penalidad</p>
                                        <p className="text-zinc-500">En virtud del daño reconocido, Ravehub procederá a cancelar la reserva y retendrá los montos abonados previamente en concepto de indemnización. No habrá derecho a reembolso. Lo anterior aplica únicamente a incumplimientos del Usuario y no afecta la garantía del Artículo 10.3 para Usuarios que cumplieron sus pagos.</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Title III */}
                        <section className="space-y-4">
                            <h3 className="text-base font-medium text-white/80 border-b border-zinc-800 pb-2">Título III: Política de Cambios, Upgrades y Cancelaciones</h3>

                            <div className="space-y-2">
                                <h4 className="font-medium text-zinc-200">Artículo 7: Regla de "Solo Upgrades"</h4>
                                <ul className="list-disc pl-5 space-y-1 marker:text-zinc-600">
                                    <li><span className="text-zinc-300">7.1. No Cambios:</span> No se permiten cambios de fecha, lugar o asiento a solicitud del Usuario, salvo lo dispuesto en este artículo y en el Artículo 10.3(b).</li>
                                    <li><span className="text-zinc-300">7.2. Upgrades (Mejora de Ticket):</span> Ravehub fomenta la mejora de la experiencia. El Usuario podrá solicitar cambiar su ticket a una categoría superior (ej. de General a VIP) sujeto a disponibilidad, pagando la diferencia de precio y el cargo administrativo correspondiente.</li>
                                    <li><span className="text-zinc-300">7.3. Prohibición de Downgrades:</span> No se aceptarán solicitudes de cambio a localidades de menor valor.</li>
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-medium text-zinc-200">Artículo 8: Modificaciones Sustanciales y Lineup</h4>
                                <ul className="list-disc pl-5 space-y-1 marker:text-zinc-600">
                                    <li><span className="text-zinc-300">8.1. Concepto de Festival:</span> En eventos masivos, el Usuario adquiere una experiencia integral. La grilla de artistas es referencial y dinámica.</li>
                                    <li><span className="text-zinc-300">8.2.</span> La cancelación, retraso o modificación de artistas no faculta al Usuario para solicitar la devolución, salvo que la cancelación afecte a más del 60% de la programación total.</li>
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-medium text-zinc-200">Artículo 9: Cancelación y Fuerza Mayor</h4>
                                <ul className="list-disc pl-5 space-y-1 marker:text-zinc-600">
                                    <li><span className="text-zinc-300">9.1. Suspensión por Fuerza Mayor:</span> En caso de que el evento no pueda realizarse por fuerza mayor, será reprogramado.</li>
                                    <li><span className="text-zinc-300">9.2. Validez del Ticket:</span> El Ticket será válido para la nueva fecha. Si el Usuario no puede asistir, tendrá un plazo de 7 días desde el anuncio para solicitar devolución.</li>
                                    <li><span className="text-zinc-300">9.3. Devolución de Dinero:</span> En caso de cancelación definitiva, se devolverá el Valor Nominal del Ticket. El reembolso se efectuará en los plazos indicados en el Artículo 10.4.</li>
                                    <li><span className="text-zinc-300">9.4. Protección del Cargo por Servicio:</span> El Cargo por Servicio no será reembolsado en caso de cancelación, ya que remunera el servicio de intermediación tecnológica ya ejecutado. Esto aplica a cancelaciones del evento; no aplica a fallas imputables a Ravehub (Artículo 10.3).</li>
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-medium text-zinc-200">Artículo 10: Limitación de Responsabilidad y Garantía por Fallas de Plataforma</h4>
                                <div className="space-y-3">
                                    <p><span className="text-zinc-300">10.1. Limitación general.</span> Salvo lo dispuesto en los numerales 10.2 al 10.8, Ravehub no será responsable por daños indirectos, lucro cesante ni gastos conexos del Usuario (transporte, alojamiento, entre otros) derivados de la cancelación o modificación del evento. En esos casos se aplicará lo dispuesto en el Artículo 9.</p>
                                    <p><span className="text-zinc-300">10.2. Aviso sobre fallas técnicas.</span> El Usuario reconoce que la plataforma puede presentar errores, interrupciones o demoras de último momento, incluyendo, sin limitarse a: generación, envío o visualización de tickets y códigos QR, transferencia de entradas, envío de correos y validación de acceso. Ravehub realizará sus mejores esfuerzos para corregirlos de inmediato (reenvío, reemisión o validación manual).</p>
                                    <div>
                                        <p><span className="text-zinc-300">10.3. Garantía de reembolso o cambio.</span> Si por causa imputable a Ravehub o a su plataforma el Usuario no recibe, no puede visualizar, transferir o utilizar un ticket válido, y Ravehub no logra solucionarlo, Ravehub enviará al Usuario por correo las siguientes opciones:</p>
                                        <ul className="list-disc pl-5 mt-2 space-y-1 marker:text-zinc-600">
                                            <li><span className="text-zinc-300">(a)</span> Reembolso del 100% del monto efectivamente pagado a Ravehub, incluido el cargo por servicio y la cuota inicial; o</li>
                                            <li><span className="text-zinc-300">(b)</span> Cambio por otro festival o concierto disponible en Ravehub, sujeto a disponibilidad y al pago de la diferencia de precio, si la hubiera.</li>
                                        </ul>
                                    </div>
                                    <p><span className="text-zinc-300">10.4. Plazo de reembolso.</span> El reembolso se efectuará en un plazo de 30 a 90 días hábiles, contados desde que el Usuario elija la opción y entregue sus datos completos y correctos. Este plazo se debe a la conciliación de pagos con pasarelas y bancos y a la validación de datos. Se devolverá por el mismo medio de pago o a una cuenta del titular de la compra.</p>
                                    <p><span className="text-zinc-300">10.5. Quiénes califican.</span> La garantía del numeral 10.3 aplica solo a Usuarios que pagaron al contado, o en cuotas completando todos los pagos dentro de los plazos pactados, incluido el plazo de gracia del Artículo 6.1. No aplica a quienes incurrieron en mora que implicó la pérdida del precio congelado (Artículo 6.1). Esos Usuarios mantienen el saldo recalculado al valor de la fase vigente y se rigen por los Artículos 6 y 9.</p>
                                    <div>
                                        <p><span className="text-zinc-300">10.6. Diferencia entre tipos de falla.</span></p>
                                        <ul className="list-disc pl-5 mt-2 space-y-1 marker:text-zinc-600">
                                            <li>Falla de Ravehub o su plataforma: se devuelve el 100% de lo pagado (Artículo 10.3).</li>
                                            <li>Cancelación definitiva del evento por el Organizador o fuerza mayor: se devuelve únicamente el Valor Nominal del Ticket, y el cargo por servicio no es reembolsable (Artículos 9.3 y 9.4).</li>
                                            <li>Las fallas de producción, seguridad o ejecución del evento son responsabilidad del Organizador (Artículo 1.2).</li>
                                        </ul>
                                    </div>
                                    <p><span className="text-zinc-300">10.7. Límite de responsabilidad.</span> La responsabilidad total de Ravehub frente al Usuario se limita al monto efectivamente pagado a Ravehub. Esto no afecta los derechos irrenunciables del consumidor ni la responsabilidad por dolo o culpa inexcusable.</p>
                                    <p><span className="text-zinc-300">10.8. Exclusiones.</span> La garantía no aplica si el problema se debe a datos incorrectos del Usuario (correo, nombre), correos en spam, tickets ya utilizados, duplicados o transferidos, fraude, o fallas de internet o dispositivo del Usuario. El Usuario debe reportar la falla por los canales oficiales de Ravehub lo antes posible.</p>
                                </div>
                            </div>
                        </section>
                    </div>
                </ScrollArea>

                <div className="p-6 pt-4 border-t border-zinc-900/50 bg-[#0A0A0A] shrink-0 sticky bottom-0 z-20">
                    <button
                        onClick={handleAccept}
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)] hover:shadow-[0_0_30px_rgba(249,115,22,0.5)] transform hover:scale-[1.01] active:scale-[0.99] tracking-wide"
                    >
                        ACEPTAR TÉRMINOS Y CONDICIONES
                    </button>
                    <p className="text-center text-[10px] text-zinc-600 mt-2 uppercase tracking-wide">
                        Al hacer clic en aceptar, confirmas haber leído y entendido las condiciones.
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    );
}
