import './theme.css'

const key = 'atlas-theme'
const choices = document.querySelectorAll<HTMLButtonElement>('[data-appearance]')

function apply(value: string | null) {
  const mode = value === 'dark' || value === 'light' ? value : 'auto'
  document.documentElement.dataset.theme = mode
  choices.forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.appearance === mode)),
  )
}

let saved: string | null = null
try {
  saved = localStorage.getItem(key)
} catch {
  // Theme controls still work with browser storage disabled.
}
apply(saved)
choices.forEach((button) => {
  button.onclick = () => {
    const mode = button.dataset.appearance!
    apply(mode)
    try {
      localStorage.setItem(key, mode)
    } catch {
      // Keep the choice for this page.
    }
  }
})
window.addEventListener('storage', (event) => {
  if (event.key === key || event.key === null) apply(event.newValue)
})
