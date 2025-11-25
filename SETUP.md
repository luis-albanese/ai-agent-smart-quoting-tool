# 🚀 Configuración del Cotizador de Tokens

## ⚠️ IMPORTANTE: Configuración Requerida

Para que la aplicación funcione correctamente, necesitas configurar tu API key de OpenAI.

### 1. Crear archivo de variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto con el siguiente contenido:

```env
OPENAI_API_KEY="sk-tu-api-key-aqui"
```

### 2. Obtener tu API Key de OpenAI

1. Ve a [OpenAI Platform](https://platform.openai.com/)
2. Inicia sesión en tu cuenta
3. Ve a "API Keys" en el menú lateral
4. Haz clic en "Create new secret key"
5. Copia la clave generada
6. Pégala en tu archivo `.env.local`

### 3. Ejecutar la aplicación

```bash
pnpm dev
```

La aplicación estará disponible en `http://localhost:3000`

## 🔧 Solución de Problemas

### Error: "AI Gateway authentication failed"

Este error ocurre cuando no tienes configurada la API key. Asegúrate de:

1. ✅ Crear el archivo `.env.local`
2. ✅ Agregar tu `OPENAI_API_KEY`
3. ✅ Reiniciar el servidor (`pnpm dev`)

### Error: "No authentication provided"

Verifica que tu archivo `.env.local` tenga el formato correcto:

```env
OPENAI_API_KEY="sk-proj-1234567890abcdef..."
```

**Nota**: No incluyas espacios alrededor del signo `=`

## 🎯 Casos de Uso Predefinidos

### 1. WhatsApp → CRM
- **Prompt**: Extrae datos de conversaciones de WhatsApp
- **Uso**: Convierte mensajes en JSON estructurado para CRM
- **Ejemplo**: "Analiza esta conversación de WhatsApp y extrae los datos del cliente"

### 2. Cotizador de Ventas
- **Prompt**: Genera cotizaciones detalladas
- **Uso**: Analiza conversaciones y crea propuestas comerciales
- **Ejemplo**: "Genera una cotización basada en esta conversación"

### 3. Asistente Básico
- **Prompt**: Asistente general
- **Uso**: Chat general con IA
- **Ejemplo**: "Responde preguntas generales"

## 📊 Modelos Disponibles

| Modelo | Entrada | Salida | Descripción |
|--------|---------|--------|-------------|
| GPT-4o Mini | $0.15/M | $0.6/M | Más rápido y económico |
| GPT-4o | $2.5/M | $10/M | Más inteligente y preciso |
| GPT-4 Turbo | $10/M | $30/M | Alta capacidad de razonamiento |
| GPT-4 | $30/M | $60/M | Modelo original GPT-4 |
| GPT-3.5 Turbo | $0.5/M | $1.5/M | Rápido y económico |

## 🎤 Funcionalidades de Audio

- **Transcripción**: Sube archivos de audio para transcribir
- **Whisper**: Utiliza Whisper de OpenAI para transcripción
- **Cálculo de Costos**: Incluye costos de transcripción en las métricas
- **Formatos**: Soporta múltiples formatos de audio

## ✅ Verificación

Una vez configurado correctamente, deberías ver:

1. ✅ La aplicación carga sin errores
2. ✅ Puedes seleccionar modelos
3. ✅ Puedes enviar mensajes
4. ✅ Las métricas se actualizan en tiempo real
5. ✅ Puedes subir archivos de audio

## 🆘 Soporte

Si tienes problemas:

1. Verifica que tu API key sea válida
2. Asegúrate de que tengas créditos en tu cuenta de OpenAI
3. Revisa la consola del navegador para errores
4. Verifica que el archivo `.env.local` esté en la raíz del proyecto
