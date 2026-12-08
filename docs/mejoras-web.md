# Mejoras de la web (diciembre 2026)

## 1. Seguridad de la cuenta

| Qué | Dónde |
| --- | --- |
| Bloqueo de 1 minuto tras 5 intentos fallidos de entrar (se guarda en `localStorage`, clave `mathquest.intentosEntrar`) | `src/utils/seguridad.ts`, `src/components/cuenta/PantallaEntrar.tsx` |
| Cierre de sesión tras 30 min sin actividad, con aviso 1 min antes | `src/auth/VigilanteInactividad.tsx` (montado en `App.tsx`) |
| Medidor de fuerza de la contraseña (registro, cambiar contraseña, crear usuario) | `src/components/cuenta/MedidorPassword.tsx` |
| Las contraseñas nuevas deben tener letras y números | `errorPassword` en `src/utils/validacionCuenta.ts` |

Los tiempos y límites son constantes en `src/utils/seguridad.ts`. Supabase Auth añade su propio límite de peticiones en el servidor.

## 2. Ayuda e indicaciones

- Textos de ayuda de cada módulo y guía de bienvenida por rol: `src/utils/ayudas.ts`.
- Recuadro «Cómo funciona»: `src/components/ayuda/AyudaModulo.tsx` (se recuerda cerrado con la clave `mathquest.ayuda.<id>`).
- Guía de bienvenida: `src/components/ayuda/GuiaBienvenida.tsx`, en «Mi cuenta» (clave `mathquest.ayuda.guia-<usuario>`).

## 3. Alertas al docente («Necesitan apoyo»)

- Regla: menos del 60 % de aciertos o 40 % o más de fallos en una operación, con al menos 10 respuestas: `src/utils/apoyo.ts`.
- Recuadro en la pestaña Progreso y botón para crear un reto de repaso: `src/components/estadisticas/PanelApoyo.tsx`.
- Usa la función existente `errores_por_operacion(p_sala_id, p_usuario_id)`; no hay cambios en la base de datos.

## Descargas

La página de inicio enlaza:

- `public/descargas/MathQuestRunner.apk`: APK del juego 3D (Godot, preset «Android»).
- `public/juego3d/`: versión web del juego 3D (Godot, preset «Web», sin hilos para que funcione en GitHub Pages).
- El APK de la app compañera en EAS Build (constante `APK_APP` en `PaginaInicio.tsx`).

Los binarios no se suben a git por su tamaño. Antes de `npm run deploy`, expórtalos desde Godot y cópialos:

```sh
cp "../../../MATHQUEST GODOT/build/MathQuestRunner.apk" public/descargas/
cp -r "../../../MATHQUEST GODOT/build/web/." public/juego3d/
```
