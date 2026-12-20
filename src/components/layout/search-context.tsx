import { createContext, useContext } from "react"

export const SearchContext = createContext<{ open: () => void }>({ open: () => {} })

export const useSearch = () => useContext(SearchContext)
