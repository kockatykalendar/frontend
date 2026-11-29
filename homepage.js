const load_json = async url => {
	const response = await fetch(url)
	if (response.ok) {
		const jsonValue = await response.json()
		return Promise.resolve(jsonValue)
	} else {
		return []
	}
}

const DEFAULT_ORGANIZERS = ['trojsten', 'p-mat', 'riesky', 'sezam', 'strom']
const DATA_URL_PREFIX = 'https://data.kockatykalendar.sk/'

let ORGANIZERS = load_json(`${DATA_URL_PREFIX}organizers.json`)



document.addEventListener('DOMContentLoaded', async () => {
	ORGANIZERS = await ORGANIZERS
	const logo = org => `${DATA_URL_PREFIX}${ORGANIZERS[org].icon}`

	// Founding organizers: square cards with centered content, the whole card links to the organizer's page; text that doesn't fit fades out
	document.getElementById('organizations').innerHTML = DEFAULT_ORGANIZERS.map(org => `
<a href="${ORGANIZERS[org].web}" target="_blank" rel="noreferrer" class="aspect-square flex flex-col justify-center border rounded-lg p-6 text-center shadow hover:shadow-lg overflow-hidden" style="border-color: ${ORGANIZERS[org].color}">
	<img src="${logo(org)}" alt="" class="h-20 mx-auto mb-4">
	<h3 class="mb-2 font-bold text-2xl">${ORGANIZERS[org].name}</h3>
	<p class="js-card-info min-h-0 overflow-hidden text-justify hyphens-auto">${ORGANIZERS[org].info ?? ''}</p>
</a>`).join('')
	const fade_cropped = new ResizeObserver(entries => {
		for (const { target } of entries) target.classList.toggle('mask-b-from-75%', target.scrollHeight > target.clientHeight)
	})
	for (const info of document.querySelectorAll('.js-card-info')) fade_cropped.observe(info)

	// Other organizers: a box as wide as a card above (logo, then name followed by the description, cropped to three lines), all vertically centered;
	// the name's link covers the whole box, the full-height button on the right (above the link) expands the description
	const others = Object.keys(ORGANIZERS).filter(org => !DEFAULT_ORGANIZERS.includes(org))
		.sort((a, b) => ORGANIZERS[a].name.localeCompare(ORGANIZERS[b].name, 'sk'))
	document.getElementById('organizations-other').innerHTML = others.map(org => `
<div class="relative flex items-center gap-4 border rounded-lg pl-4 shadow hover:shadow-md">
	<img src="${logo(org)}" alt="" class="w-18 h-18 my-2 object-contain flex-none">
	<!-- Justified only with a description; &nbsp; keeps the name's last word with the description's first, so a line holding just the name isn't stretched -->
	<p class="js-org-info line-clamp-3 min-w-0 flex-1 my-2 hyphens-auto ${ORGANIZERS[org].info ? 'text-justify' : 'mr-4'}">
		<a href="${ORGANIZERS[org].web}" target="_blank" rel="noreferrer" class="font-bold hyphens-none after:absolute after:inset-0">${ORGANIZERS[org].name}</a>${ORGANIZERS[org].info ? `&nbsp;<span class="text-sm text-gray-700">${ORGANIZERS[org].info}</span>` : ''}
	</p>
	${ORGANIZERS[org].info ? `<button type="button" title="Zobraziť celý popis" class="js-org-toggle relative flex-none self-stretch px-2 rounded-r-lg text-gray-600 hover:bg-gray-200 cursor-pointer">
		<svg viewBox="0 0 24 24" class="w-6 h-6 transition-transform" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
	</button>` : ''}
</div>`).join('')
	for (const button of document.querySelectorAll('.js-org-toggle')) {
		button.addEventListener('click', e => {
			const cropped = button.parentElement.querySelector('.js-org-info').classList.toggle('line-clamp-3')
			button.querySelector('svg').classList.toggle('rotate-180', !cropped)
		})
	}
})


function tryAutoRedirect() {
  let last_visit = localStorage.getItem("kk-last_visit", null);
  localStorage.setItem("kk-last_visit", Date.now());
  if (last_visit === null) return; // Do not autoredirect if was never visited before
  if (sessionStorage.getItem("kk-visited_now") === "true") return; // Do not autoredirect if other page was visited just before
  if (Date.now() - last_visit > 1000 * 60 * 60 * 8) window.location.href = "terminy.html"; // Auto redirect if was visited at least 8 hours ago
}
