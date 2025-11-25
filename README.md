# Cotizador de Tokens - Agentes IA

Una aplicación web para cotizar el uso de tokens de OpenAI y calcular costos en tiempo real para diferentes casos de uso.

## 🚀 Características

- **Chat con IA**: Interfaz de chat completa con OpenAI
- **Cálculo de Tokens**: Cálculo automático de tokens y costos por modelo
- **Soporte de Audio**: Transcripción de audio con Whisper
- **Múltiples Modelos**: Soporte para todos los modelos de OpenAI
- **Casos de Uso**: Prompts predefinidos para diferentes escenarios
- **Métricas en Tiempo Real**: Panel de métricas con costos detallados

## 🛠️ Configuración

### ⚠️ IMPORTANTE: Configuración Requerida

**Para que la aplicación funcione, necesitas configurar tu API key de OpenAI.**

### 1. Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
OPENAI_API_KEY="sk-tu-api-key-aqui"
```

**Obtener tu API Key:**
1. Ve a [OpenAI Platform](https://platform.openai.com/)
2. Inicia sesión en tu cuenta
3. Ve a "API Keys" en el menú lateral
4. Haz clic en "Create new secret key"
5. Copia la clave generada

### 2. Instalación

```bash
pnpm install
```

### 3. Ejecutar en Desarrollo

```bash
pnpm dev
```

La aplicación estará disponible en `http://localhost:3000`

### 🔧 Solución de Problemas

Si ves el error "AI Gateway authentication failed":
1. ✅ Verifica que tengas el archivo `.env.local`
2. ✅ Asegúrate de que tu API key sea válida
3. ✅ Reinicia el servidor (`pnpm dev`)

## 📋 Casos de Uso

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

## 🎯 Modelos Soportados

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

## 📊 Métricas

El panel de métricas muestra:
- **Tokens de Entrada**: Tokens del prompt del usuario
- **Tokens de Salida**: Tokens de la respuesta de la IA
- **Total de Tokens**: Suma de entrada y salida
- **Costo Estimado**: Costo en USD basado en el modelo seleccionado
- **Desglose de Costos**: Desglose detallado por entrada/salida

## 🔧 Configuración Avanzada

### Temperatura
- **0.0**: Respuestas más precisas y determinísticas
- **0.7**: Balance entre creatividad y precisión (recomendado)
- **2.0**: Respuestas más creativas y variadas

### Prompts del Sistema
Puedes personalizar el comportamiento del asistente modificando el prompt del sistema en el panel de configuración.

## 🚀 Despliegue

### Vercel (Recomendado)
1. Conecta tu repositorio a Vercel
2. Agrega la variable de entorno `OPENAI_API_KEY`
3. Despliega automáticamente

### Docker
```bash
docker build -t cotizador-tokens .
docker run -p 3000:3000 -e OPENAI_API_KEY=tu_key cotizador-tokens
```

## 📝 Notas Importantes

- **API Key**: Necesitas una API key válida de OpenAI
- **Costos**: Los precios mostrados son por 1M de tokens
- **Límites**: Respeta los límites de rate de OpenAI
- **Seguridad**: No compartas tu API key públicamente

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.
