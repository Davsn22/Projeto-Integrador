const puppeteer = require('puppeteer');
const axios = require('axios');

// URL do Apps Script
const WEBHOOK =
'https://script.google.com/macros/s/AKfycbxhCj4EJm7g8O_oPZopu8lsZT5tiu7Ij1cgwdyGzNPfwe7AUxPvy7pNrBzCc2TAljjd/exec';

// Lista de perfis
const perfis = [
    'ti.senac.sti',
    'tisenacsantaines',
    'senacmaranhao',
    'administrativo_01',
    'tecestetica2025_senac',
    
];

async function capturarLinksPerfil(page, usuario) {

    try {

        const url =
            `https://www.instagram.com/${usuario}/`;

        console.log('\n=================================');
        console.log(`INICIANDO PERFIL @${usuario}`);
        console.log('URL:', url);

        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 60000
        });

        console.log('Página carregada');

        await new Promise(r =>
            setTimeout(r, 5000)
        );

        const titulo =
            await page.title();

        console.log(
            'Título da página:',
            titulo
        );

        const currentUrl =
            page.url();

        console.log(
            'URL atual:',
            currentUrl
        );

        const html =
            await page.content();

        console.log(
            'HTML tamanho:',
            html.length
        );

        const pediuLogin =
            html.includes('login')
            ||
            html.includes('Log in')
            ||
            html.includes('Entrar');

        console.log(
            'Instagram pediu login?',
            pediuLogin
        );

        console.log(
            '\nIniciando scroll...\n'
        );

        for (let i = 1; i <= 5; i++) {

            console.log(
                `Scroll ${i}`
            );

            await page.evaluate(() => {
                window.scrollTo(
                    0,
                    document.body.scrollHeight
                );
            });

            await new Promise(r =>
                setTimeout(r, 3000)
            );
        }

        console.log(
            '\nCapturando links <a>...'
        );

        const anchors =
            await page.$$eval(
                'a',
                els =>
                    els.map(
                        a => a.href
                    )
            );

        console.log(
            'Total de <a>:',
            anchors.length
        );

        console.log(
            '\nPrimeiros links encontrados:'
        );

        console.log(
            anchors.slice(0, 30)
        );

        const reelsOuPosts =
            anchors.filter(link => {

                return (
                    link.includes('/reel/')
                    ||
                    link.includes('/p/')
                );
            });

        console.log(
            '\nLinks filtrados:'
        );

        console.log(
            reelsOuPosts
        );

        const links =
            [...new Set(reelsOuPosts)]
            .map(link => ({
                perfil: usuario,
                link,
                tipo:
                    link.includes('/reel/')
                        ? 'reel'
                        : 'post'
            }));

        console.log(
            `\nTOTAL CAPTURADO: ${links.length}`
        );

        return links;

    } catch (erro) {

        console.log(
            '\nERRO NO PERFIL'
        );

        console.log(erro);

        return [];
    }
}

async function salvarNoGS(lista) {

    try {

        console.log(
            '\n========================'
        );

        console.log(
            'ENVIANDO PARA PLANILHA'
        );

        console.log(
            'Quantidade registros:',
            lista.length
        );

        console.log(
            'Webhook:',
            WEBHOOK
        );

        const response =
            await axios.post(
                WEBHOOK,
                lista,
                {
                    headers: {
                        'Content-Type':
                            'application/json'
                    }
                }
            );

        console.log(
            '\nRESPOSTA APPS SCRIPT:'
        );

        console.dir(
            response.data,
            {
                depth: null
            }
        );

    } catch (erro) {

        console.log(
            '\nERRO COMPLETO AO SALVAR'
        );

        if (erro.response) {

            console.log(
                'STATUS:',
                erro.response.status
            );

            console.log(
                'HEADERS:'
            );

            console.dir(
                erro.response.headers,
                { depth: null }
            );

            console.log(
                'BODY:'
            );

            console.dir(
                erro.response.data,
                { depth: null }
            );

        } else {

            console.log(
                erro.message
            );
        }
    }
}

(async () => {

    console.log(
        'ABRINDO NAVEGADOR'
    );

    const browser =
        await puppeteer.launch({

            headless: false,

            defaultViewport: null,

            executablePath:
                'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',

            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox'
            ]
        });

    const page =
        await browser.newPage();

    await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36'
    );

    

    let todosLinks = [];

    for (const perfil of perfis) {

        const links =
            await capturarLinksPerfil(
                page,
                perfil
            );

        todosLinks.push(
            ...links
        );
    }

    console.log(
        '\n========================'
    );

    console.log(
        'TODOS LINKS ENCONTRADOS:'
    );

    console.log(
        todosLinks
    );


    async function capturarYoutube(page) {

    try {

        console.log(
            '\nBUSCANDO YOUTUBE #senac'
        );

        await page.goto(
            'https://www.youtube.com/results?search_query=%23senac',
            {
                waitUntil: 'networkidle2',
                timeout: 60000
            }
        );

        await new Promise(r =>
            setTimeout(r, 4000)
        );

        for (let i = 1; i <= 4; i++) {

            console.log(
                `Scroll youtube ${i}`
            );

            await page.evaluate(() => {
                window.scrollTo(
                    0,
                    document.body.scrollHeight
                );
            });

            await new Promise(r =>
                setTimeout(r, 2000)
            );
        }

        const videos =
            await page.$$eval(
                'a#video-title',
                els =>
                    els.map(el => ({
                        titulo:
                            el.title,
                        link:
                            el.href
                    }))
            );

        console.log(
            'Vídeos encontrados:',
            videos.length
        );

        return videos.map(v => ({
            origem: 'youtube',
            busca: '#senac',
            titulo: v.titulo,
            link: v.link,
            canal: ''
        }));

    } catch (erro) {

        console.log(
            'Erro Youtube:'
        );

        console.log(erro);

        return [];
    }
}

const youtubeLinks =
    await capturarYoutube(page);

todosLinks.push(
    ...youtubeLinks
);

    await browser.close();

    if (todosLinks.length > 0) {

        await salvarNoGS(
            todosLinks
        );

    } else {

        console.log(
            '\nNENHUM LINK ENCONTRADO'
        );
    }

    console.log(
        '\nFINALIZADO'
    );

})();