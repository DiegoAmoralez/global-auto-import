import { useQuery } from "@tanstack/react-query";
import { createFallbackExchangeRates, fetchExchangeRates } from "@/lib/currency/exchangeRates";

const EXCHANGE_RATES_QUERY_KEY = ["exchange-rates"] as const;

const ONE_HOUR_MS = 60 * 60 * 1000;

export const useExchangeRates = () =>
  useQuery({
    queryKey: EXCHANGE_RATES_QUERY_KEY,
    queryFn: fetchExchangeRates,
    staleTime: ONE_HOUR_MS,
    gcTime: ONE_HOUR_MS * 24,
    retry: 2,
    refetchOnWindowFocus: true,
    placeholderData: createFallbackExchangeRates,
  });
