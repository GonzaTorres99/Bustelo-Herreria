export const contactEmail = 'busteloherreria@hotmail.com'

const configuredNumber = import.meta.env.VITE_WHATSAPP_COMERCIAL?.trim() ?? ''
export const whatsappNumber = /^[1-9][0-9]{7,14}$/.test(configuredNumber) ? configuredNumber : ''
