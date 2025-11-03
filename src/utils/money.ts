/**
 *
 * @param value 10.2
 * @param currency UDS / BRL
 * @param locale en-US / pt-BR
 * @returns R$10,20
 */
export const formatCurrency = (value: number, currency: string, locale = 'en-US') => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(value);
};

/**
 * Funcao arredonda valor original e o multiplica por 100 para retorna-lo em centavos, e arredonda o valor novamente antes de retorna-lo
 * @param value
 * @returns
 */
export const moneyToCents = (value: number) => value * 100;

/**
 * Funcao converte valor em centavos para reais, dividindo por 100 e arredondando o resultado
 * @param cents
 * @returns
 */
export const centsToMoney = (cents: number) => cents / 100;
