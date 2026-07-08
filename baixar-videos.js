const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const axios = require('axios');

const SHEET_ID =
'1AHm6Qm_zge35q_i7ZZbfjaIJ3w_Ab4X0IfVpYRGOqP4';

const GID_LINKS = '0';
const GID_YOUTUBE = '933554679';

const PASTA =
path.join(__dirname, 'videos');

if (!fs.existsSync(PASTA)) {
    fs.mkdirSync(PASTA);
}

async function carregarSheet(gid) {

    const url =
`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&gid=${gid}`;

    const response =
        await axios.get(url);

    const text =
        response.data;

    const json =
        JSON.parse(
            text.substring(47)
                .slice(0, -2)
        );

    return json.table.rows.map(
        r =>
            r.c.map(c =>
                c?.v || ''
            )
    );
}

function baixarVideo(url, nome) {

    return new Promise(
        (resolve) => {

            const arquivo =
                path.join(
                    PASTA,
                    `${nome}.mp4`
                );

            if (
                fs.existsSync(
                    arquivo
                )
            ) {

                console.log(
                    'Já existe:',
                    nome
                );

                return resolve();
            }

            console.log(
                'Baixando:',
                nome
            );

            const comando =
`yt-dlp -o "${arquivo}" "${url}"`;

            exec(
                comando,
                (erro, stdout, stderr) => {

                    if (erro) {

                        console.log(
                            'Erro:',
                            nome
                        );

                        console.log(
                            stderr
                        );

                        return resolve();
                    }

                    console.log(
                        'OK:',
                        nome
                    );

                    resolve();
                }
            );
        }
    );
}

function nomeSeguro(txt) {

    return txt
        .replace(
            /[^a-zA-Z0-9_-]/g,
            '_'
        )
        .substring(0, 80);
}

(async () => {

    console.log(
        'Lendo planilha...'
    );

    const instagram =
        await carregarSheet(
            GID_LINKS
        );

    const youtube =
        await carregarSheet(
            GID_YOUTUBE
        );

    console.log(
        'Instagram:',
        instagram.length
    );

    console.log(
        'Youtube:',
        youtube.length
    );

    // INSTAGRAM
    for (
        const row of
        instagram.slice(1)
    ) {

        const perfil =
            row[0];

        const link =
            row[1];

        if (!link)
            continue;

        const id =
            link.split('/')
                .filter(Boolean)
                .pop();

        const nome =
            nomeSeguro(
                `${perfil}_${id}`
            );

        await baixarVideo(
            link,
            nome
        );
    }

    // YOUTUBE
    for (
        const row of
        youtube.slice(1)
    ) {

        const titulo =
            row[1];

        const link =
            row[2];

        if (!link)
            continue;

        const nome =
            nomeSeguro(
                titulo ||
                'youtube'
            );

        await baixarVideo(
            link,
            nome
        );
    }

    console.log(
        '\nFINALIZADO'
    );

})();