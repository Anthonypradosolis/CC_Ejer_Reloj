import { Temporal } from "https://cdn.jsdelivr.net/npm/@js-temporal/polyfill/+esm";

const reloj = document.getElementById("reloj");
const input = document.getElementById("alarma");
const activarAlarma = document.getElementById("activar-alarma");
const sonido = document.getElementById("sonido");

const fechaDiv = document.getElementById("fecha");
const horaFinInput = document.getElementById("hora-fin");
const iniciarCuentaBtn = document.getElementById("iniciar-cuenta");
const detenerCuentaBtn = document.getElementById("detener-cuenta");
const cuentaDiv = document.getElementById("cuenta");

let alarma = null;
let ahora = null;
let ahoraString = null;
let cuentaInterval = null;
let objetivoDateTime = null; // Temporal.PlainDateTime target

function consultaActualizaHora() {
  // Usamos PlainDateTime para tener fecha y hora juntas
  const ahoraDT = Temporal.Now.plainDateTimeISO();
  ahora = ahoraDT.toPlainTime();
  ahoraString = ahora.toString({ smallestUnit: "second" });
  reloj.textContent = ahoraString;

  // Mostrar fecha completa usando la API de localización (es-ES)
  const hoy = ahoraDT.toPlainDate();
  fechaDiv.textContent = hoy.toLocaleString("es-ES", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // También actualizar la vista detallada si existe
  //const pFechas = document.getElementById("fechas");
  //if (pFechas) pFechas.textContent = ahoraDT.toString({ smallestUnit: "second" });

}

function compruebaAlarma() {
  // Disparar solo cuando coincide hora y minuto; opcionalmente al segundo 0
  if (alarma && alarma.hour === ahora.hour && alarma.minute === ahora.minute && ahora.second === 0) {
    sonido.play();
    alert("Ring ring ring");
    alarma = null;
  }
}

consultaActualizaHora();
setInterval(() => {
  consultaActualizaHora();
  compruebaAlarma();
}, 1000);

activarAlarma.addEventListener("click", () => {
  // Guardamos PlainTime
  alarma = Temporal.PlainTime.from(input.value);
});

// Cuenta atrás: ahora trabajamos con PlainDateTime para soportar cruce de medianoche
function actualizarCuenta() {
  if (!objetivoDateTime) return;
  const ahoraDT = Temporal.Now.plainDateTimeISO();

  // Si ya alcanzamos o pasamos el objetivo
  if (Temporal.PlainDateTime.compare(ahoraDT, objetivoDateTime) >= 0) {
    cuentaDiv.textContent = "00:00:00";
    if (cuentaInterval) {
      clearInterval(cuentaInterval);
      cuentaInterval = null;
    }
    // Notificar fin de la cuenta
    try { sonido.play(); } catch (e) {}
    alert("Cuenta finalizada");
    objetivoDateTime = null;
    return;
  }

  // Duración entre ahora y objetivo en segundos
  const dur = ahoraDT.until(objetivoDateTime, { largestUnit: "seconds", smallestUnit: "seconds" });
  const totalSeconds = Math.max(0, Math.floor(dur.total("seconds")));

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  cuentaDiv.textContent = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

iniciarCuentaBtn.addEventListener("click", () => {
  if (!horaFinInput.value) return alert("Selecciona una hora de fin.");
  const plainTime = Temporal.PlainTime.from(horaFinInput.value);
  const hoy = Temporal.Now.plainDateISO();
  // Combinar fecha de hoy con la hora objetivo
  objetivoDateTime = hoy.toPlainDateTime(plainTime);

  // Si el objetivo está en el pasado para hoy, se asume el día siguiente
  const ahoraDT = Temporal.Now.plainDateTimeISO();
  if (Temporal.PlainDateTime.compare(objetivoDateTime, ahoraDT) <= 0) {
    objetivoDateTime = objetivoDateTime.add({ days: 1 });
  }

  // Arrancar/actualizar intervalo
  actualizarCuenta();
  if (cuentaInterval) clearInterval(cuentaInterval);
  cuentaInterval = setInterval(actualizarCuenta, 1000);
});

detenerCuentaBtn.addEventListener("click", () => {
  if (cuentaInterval) {
    clearInterval(cuentaInterval);
    cuentaInterval = null;
  }
  cuentaDiv.textContent = "00:00:00";
  objetivoDateTime = null;
});
