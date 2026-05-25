import { useEffect, useState } from 'react'

const API_BASE = 'https://location-selector.labs.crio.do'

function App() {
  const [countries, setCountries] = useState([])
  const [states, setStates] = useState([])
  const [cities, setCities] = useState([])
  const [selectedCountry, setSelectedCountry] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const [isLoadingCountries, setIsLoadingCountries] = useState(false)
  const [isLoadingStates, setIsLoadingStates] = useState(false)
  const [isLoadingCities, setIsLoadingCities] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadCountries() {
      setIsLoadingCountries(true)
      setErrorMessage('')

      try {
        const response = await fetch(`${API_BASE}/countries`)

        if (!response.ok) {
          throw new Error(`Failed to load countries (${response.status})`)
        }

        const data = await response.json()

        if (isMounted) {
          setCountries(Array.isArray(data) ? data : [])
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.message)
        }
      } finally {
        if (isMounted) {
          setIsLoadingCountries(false)
        }
      }
    }

    loadCountries()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!selectedCountry) {
      setStates([])
      setSelectedState('')
      setCities([])
      setSelectedCity('')
      return
    }

    let isMounted = true

    async function loadStates() {
      setIsLoadingStates(true)
      setErrorMessage('')
      setStates([])
      setSelectedState('')
      setCities([])
      setSelectedCity('')

      try {
        const response = await fetch(
          `${API_BASE}/country=${encodeURIComponent(selectedCountry)}/states`,
        )

        if (!response.ok) {
          throw new Error(`Failed to load states for ${selectedCountry} (${response.status})`)
        }

        const data = await response.json()

        if (isMounted) {
          setStates(Array.isArray(data) ? data : [])
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.message)
        }
      } finally {
        if (isMounted) {
          setIsLoadingStates(false)
        }
      }
    }

    loadStates()

    return () => {
      isMounted = false
    }
  }, [selectedCountry])

  useEffect(() => {
    if (!selectedCountry || !selectedState) {
      setCities([])
      setSelectedCity('')
      return
    }

    let isMounted = true

    async function loadCities() {
      setIsLoadingCities(true)
      setErrorMessage('')
      setCities([])
      setSelectedCity('')

      try {
        const response = await fetch(
          `${API_BASE}/country=${encodeURIComponent(selectedCountry)}/state=${encodeURIComponent(selectedState)}/cities`,
        )

        if (!response.ok) {
          throw new Error(`Failed to load cities for ${selectedState} (${response.status})`)
        }

        const data = await response.json()

        if (isMounted) {
          setCities(Array.isArray(data) ? data : [])
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.message)
        }
      } finally {
        if (isMounted) {
          setIsLoadingCities(false)
        }
      }
    }

    loadCities()

    return () => {
      isMounted = false
    }
  }, [selectedCountry, selectedState])

  const selectionMessage =
    selectedCountry && selectedState && selectedCity
      ? `You selected ${selectedCity}, ${selectedState}, ${selectedCountry}`
      : ''

  return (
    <main className="app-shell">
      <section className="location-card">
        <p className="eyebrow">Interactive Location Selector</p>
        <h1>Select your location</h1>
        <p className="intro">
          Choose a country first, then unlock the state and city dropdowns as the
          API data loads.
        </p>

        <div className="dropdown-grid">
          <label className="field">
            <span>Select Country</span>
            <select
              value={selectedCountry}
              onChange={(event) => setSelectedCountry(event.target.value)}
              aria-label="Select Country"
            >
              <option key="country-placeholder" value="">
                {isLoadingCountries ? 'Loading countries...' : 'Select Country'}
              </option>
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Select State</span>
            <select
              value={selectedState}
              onChange={(event) => setSelectedState(event.target.value)}
              disabled={!selectedCountry || isLoadingStates}
              aria-label="Select State"
            >
              <option key="state-placeholder" value="">
                {!selectedCountry
                  ? 'Select Country first'
                  : isLoadingStates
                    ? 'Loading states...'
                    : 'Select State'}
              </option>
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Select City</span>
            <select
              value={selectedCity}
              onChange={(event) => setSelectedCity(event.target.value)}
              disabled={!selectedState || isLoadingCities}
              aria-label="Select City"
            >
              <option key="city-placeholder" value="">
                {!selectedState
                  ? 'Select State first'
                  : isLoadingCities
                    ? 'Loading cities...'
                    : 'Select City'}
              </option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>
        </div>

        {errorMessage ? <p className="error">{errorMessage}</p> : null}

        {selectionMessage ? <p className="selection-message">{selectionMessage}</p> : null}
      </section>
    </main>
  )
}

export default App
