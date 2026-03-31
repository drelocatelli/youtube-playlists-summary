// Gerenciador de Status (Mantido como você fez)
const status = document.createElement('div');
status.classList.add('loading-status');

document.addEventListener('load-articles-youtube', function(e) {
    // Se não passarmos um alvo, ele não sabe onde colocar
    const alvo = e.detail.targetElement; 
    if (!alvo) return;

    // Tenta encontrar um loading já existente dentro DESSE widget
    let loader = alvo.querySelector('.loading-status');

    if (e.detail.isLoading) {
        if (!loader) {
            loader = document.createElement('div');
            loader.classList.add('loading-status');
            loader.innerHTML = 'Carregando...';
            // Coloca no topo do conteúdo do details
            alvo.appendChild(loader);
        }
    } else {
        if (loader) loader.remove();
    }
});
function criarWidgetVideo(tituloPlaylist, playlistId, seletorDestino) {
    const details = document.createElement('details');
    details.classList.add('widget-playlist');
    
    const summary = document.createElement('summary');
    summary.innerText = tituloPlaylist;
    
    const contentContainer = document.createElement('div');
    const listContainer = document.createElement('ul');
    const loadMoreBtn = document.createElement('button');
loadMoreBtn.style.margin = '1rem 0 ';
    loadMoreBtn.innerText = 'Carregar mais...';
    loadMoreBtn.style.display = 'none';

    contentContainer.appendChild(listContainer);
    contentContainer.appendChild(loadMoreBtn);
    details.appendChild(summary);
    details.appendChild(contentContainer);
    
    const destino = document.querySelector(seletorDestino);
    if (destino) destino.appendChild(details);

    let nextPageToken = '';

    function buscarDados(token = '') {
        const url = `https://project-nppug.vercel.app/api/youtube/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=10&pageToken=${token}`;

        // AQUI ESTÁ A MUDANÇA: Passamos o "details" como alvo
        document.dispatchEvent(new CustomEvent('load-articles-youtube', { 
            detail: { 
                isLoading: true, 
                targetElement: details // O evento agora sabe quem chamou
            } 
        }));

        setTimeout(() => {
            fetch(url)
                .then(res => res.json())
                .then(res => {
                    nextPageToken = res.nextPageToken || '';
                    loadMoreBtn.style.display = nextPageToken ? 'block' : 'none';

                    res.items.forEach(el => {
                        const item = el.snippet;
                        const li = document.createElement('li');
                        li.innerHTML = `<a href="https://www.youtube.com/watch?v=${item.resourceId.videoId}" target="_blank">${item.title}</a>`;
                        listContainer.appendChild(li);
                    });
                })
                .finally(() => {
                    // Finaliza o loading no alvo específico
                    document.dispatchEvent(new CustomEvent('load-articles-youtube', { 
                        detail: { 
                            isLoading: false, 
                            targetElement: details 
                        } 
                    }));
                });
        }, 2000);
    }

    details.addEventListener('toggle', () => {
        if (details.open && listContainer.childElementCount === 0) {
            buscarDados();
        }
    });

    loadMoreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        buscarDados(nextPageToken);
    });
}
