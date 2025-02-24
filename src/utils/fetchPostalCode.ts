import axios from 'axios'

export async function fetchPostalCode(postalCode: number | string) {
  try {
    const numbers = String(postalCode).replace(/\D/gm, '')

    const { data } = await axios.get(
      `https://viacep.com.br/ws/${numbers}/json/`
    )

    return {
      postal_code: numbers,
      address: data.logradouro,
      neighborhood: data.bairro,
      city: data.localidade,
      state: data.uf,
      country: 'BR'
    }
  } catch {
    return null
  }
}
