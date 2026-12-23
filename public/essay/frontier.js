const byId = id => document.getElementById(id)
const menu = document.querySelector('details')
const rail = byId('menu').cloneNode(true)
rail.removeAttribute('id')
document.querySelector('aside').append(rail)

document.addEventListener('click', event => {
  if (!event.target.closest('summary')) menu.open = false
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})

const chapters = [...document.querySelectorAll('section')]
const links = document.querySelectorAll('nav a')
let currentChapter

function updateProgress() {
  const distance = document.documentElement.scrollHeight - innerHeight
  const progress = Math.max(0, Math.min(100, Math.round(scrollY / distance * 100))) + '%'
  byId('bar').style.width = progress
  byId('percent').textContent = progress

  const chapter = chapters.filter(section => section.getBoundingClientRect().top < innerHeight * .35).pop()
  if (chapter === currentChapter) return
  currentChapter = chapter
  const hash = chapter ? '#' + chapter.id : ''
  byId('language').hash = hash
  links.forEach(link => link.classList.toggle('active', link.hash === hash))
}

let size = 20
function resizeText(delta) {
  size = Math.max(18, Math.min(26, size + delta))
  document.documentElement.style.setProperty('--size', size + 'px')
  updateProgress()
}
byId('less').onclick = () => resizeText(-2)
byId('more').onclick = () => resizeText(2)

function drawFigures() {
  const stage = document.querySelector('input[name="stage"]:checked')
  byId('productivity').dataset.stage = stage.value
  byId('relation').textContent = stage.dataset.relation
  byId('economy').dataset.mode = document.querySelector('input[name="economy"]:checked').value
  updateProgress()
}
document.querySelectorAll('figure input').forEach(input => input.addEventListener('change', drawFigures))
window.addEventListener('scroll', updateProgress, { passive: true })
window.addEventListener('resize', updateProgress)
window.addEventListener('pageshow', drawFigures)
drawFigures()
