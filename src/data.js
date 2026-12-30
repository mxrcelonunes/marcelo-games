// Não Pode: dígito inicial = dificuldade (1 fácil, 2 médio, 3 difícil)
const NP_CATS={
objetos:{n:'Objetos',l:`1Celular:telefone,ligar,tela,aplicativo,bateria
1Guarda-chuva:chuva,abrir,molhar,cabo,proteger
1Geladeira:frio,cozinha,gelo,comida,porta
2Escova de dente:boca,pasta,limpar,banheiro,dentista
1Óculos:olhos,ver,lente,grau,rosto
2Controle remoto:televisão,canal,botão,pilha,sofá
1Travesseiro:dormir,cama,cabeça,fronha,macio
2Espelho:reflexo,vidro,imagem,banheiro,olhar
2Carregador:celular,bateria,tomada,cabo,energia
3Ventilador:vento,calor,hélice,girar,ar
2Mochila:costas,escola,bolsa,carregar,alça
3Cadeado:chave,trancar,fechar,segredo,corrente
2Liquidificador:bater,suco,cozinha,vitamina,copo
3Panela de pressão:feijão,apito,cozinhar,tampa,vapor
1Tesoura:cortar,papel,lâmina,costura,pontas
1Relógio:hora,pulso,ponteiro,tempo,minuto
2Mala:viagem,roupa,rodinha,aeroporto,arrumar
2Fone de ouvido:música,orelha,escutar,som,bluetooth
3Fita métrica:medir,centímetro,tamanho,costureira,metro`},
comida:{n:'Comida',l:`1Pizza:queijo,massa,forno,italiana,fatia
1Brigadeiro:chocolate,festa,doce,granulado,aniversário
1Feijoada:feijão,preto,porco,sábado,arroz
2Churrasco:carne,carvão,espeto,domingo,grelha
1Pão de queijo:mineiro,polvilho,café,bolinha,forno
2Açaí:roxo,tigela,granola,fruta,Pará
2Coxinha:frango,salgado,massa,festa,frita
2Sushi:japonês,peixe,arroz,alga,cru
3Pastel:feira,frito,massa,caldo de cana,recheio
1Pipoca:milho,cinema,estourar,panela,manteiga
2Hambúrguer:pão,carne,lanche,queijo,McDonald's
3Tapioca:goma,mandioca,nordeste,frigideira,recheio
3Moqueca:peixe,dendê,Bahia,capixaba,panela
2Caipirinha:limão,cachaça,açúcar,gelo,drink
3Strogonoff:carne,frango,creme de leite,batata palha,arroz
1Chocolate:cacau,doce,Páscoa,barra,ovo
1Sorvete:gelado,casquinha,sabor,bola,verão
2Lasanha:massa,queijo,camada,forno,molho
2Pipoca doce:milho,cinema,estourar,açúcar,panela
3Farofa:mandioca,churrasco,farinha,bacon,seca`},
esporte:{n:'Esporte',l:`1Futebol:bola,gol,time,campo,jogador
2Pênalti:gol,goleiro,cobrar,falta,marca
2Copa do Mundo:Fifa,seleção,futebol,taça,quatro anos
2Surfe:onda,prancha,mar,praia,surfista
3Impedimento:bandeirinha,linha,atacante,juiz,regra
2Vôlei:rede,bola,saque,cortada,praia
3Fórmula 1:carro,corrida,Senna,piloto,pista
2Academia:musculação,peso,treino,personal,suor
3Maratona:correr,42,quilômetros,prova,atleta
2Skate:rodinhas,manobra,tábua,pista,andar
3VAR:vídeo,árbitro,revisão,lance,tela
1Natação:piscina,nadar,água,touca,braçada
1Basquete:cesta,bola,quadra,alto,NBA
2Árbitro:juiz,apito,cartão,falta,jogo
2Gandula:bola,campo,lateral,buscar,gol
3Escanteio:canto,bola,bandeirinha,área,cobrar`},
tv:{n:'Filmes e TV',l:`1Novela:Globo,capítulo,personagem,TV,noite
2Netflix:série,streaming,filme,assistir,assinatura
2Super-herói:poder,capa,salvar,vilão,Marvel
2Big Brother:casa,reality,paredão,eliminação,Globo
3Oscar:prêmio,cinema,estatueta,Hollywood,ator
2Desenho animado:criança,personagem,animação,TV,Disney
3Trilha sonora:música,filme,fundo,cena,compositor
2Youtuber:vídeo,canal,inscrever,internet,influenciador
3Spoiler:contar,final,estragar,série,surpresa
3Maratonar:série,episódios,seguidos,assistir,Netflix
1Filme de terror:medo,susto,sangue,fantasma,gritar
2Dublagem:voz,ator,legenda,português,filme
2Final de novela:capítulo,casamento,vilã,Globo,último
3Figurante:ator,cena,fundo,novela,papel`},
lugares:{n:'Lugares',l:`1Praia:areia,mar,sol,onda,verão
2Shopping:loja,comprar,vitrine,praça de alimentação,cinema
2Aeroporto:avião,voo,embarque,mala,passaporte
1Hospital:médico,doente,enfermeira,cirurgia,ambulância
2Florianópolis:ilha,Santa Catarina,praia,ponte,Floripa
2Disney:Orlando,Mickey,parque,castelo,Estados Unidos
3Biblioteca:livro,ler,silêncio,emprestar,estante
2Padaria:pão,francês,café,manhã,balcão
3Rodoviária:ônibus,viagem,passagem,plataforma,mala
3Cartório:documento,assinatura,firma,reconhecer,registro
1Escola:aluno,professor,aula,estudar,recreio
1Cinema:filme,pipoca,tela,ingresso,sessão
2Elevador:subir,andar,prédio,botão,porta
2Posto de gasolina:carro,abastecer,combustível,tanque,frentista
3Sala de espera:consulta,médico,revista,cadeira,aguardar`},
profissoes:{n:'Profissões',l:`1Médico:hospital,doença,consulta,receita,paciente
1Professor:escola,aula,aluno,ensinar,prova
2Dentista:dente,boca,cárie,consultório,motorzinho
2Bombeiro:fogo,incêndio,mangueira,caminhão,resgate
2Piloto:avião,voar,cabine,aeroporto,comandante
3Advogado:justiça,tribunal,processo,juiz,lei
2Garçom:restaurante,mesa,pedido,bandeja,gorjeta
3Influenciador:Instagram,seguidores,publi,redes,internet
3Agrônomo:lavoura,campo,planta,solo,fazenda
1Policial:prender,ladrão,farda,viatura,arma
1Cabeleireiro:cabelo,cortar,salão,tesoura,barba
2Motorista:dirigir,carro,volante,ônibus,Uber
2Mecânico:carro,oficina,consertar,motor,graxa
3Sommelier:vinho,taça,uva,provar,restaurante`},
agro:{n:'Agro',l:`1Trator:fazenda,máquina,arar,campo,rodas
1Vaca:leite,boi,mu,fazenda,curral
2Soja:grão,plantio,colheita,safra,óleo
2Colheitadeira:colher,máquina,grão,lavoura,safra
2Milho:espiga,pamonha,amarelo,pipoca,plantar
3Safrinha:segunda,milho,safra,plantio,soja
2Fazendeiro:fazenda,produtor,roça,terra,gado
3Agrishow:feira,Ribeirão Preto,máquinas,agro,exposição
2Rally da Safra:expedição,lavoura,soja,milho,Agroconsult
1Galinha:ovo,pintinho,granja,penas,cocoricó
3Irrigação:água,pivô,lavoura,molhar,seca
1Cavalo:montar,galope,crina,sela,animal
2Celeiro:guardar,fazenda,feno,madeira,animais
2Drone agrícola:voar,lavoura,pulverizar,controle,hélice
3Entressafra:colheita,plantio,período,safra,intervalo`},
role:{n:'Festa e rolê',l:`1Aniversário:bolo,parabéns,vela,festa,presente
2Ressaca:bebida,dor de cabeça,dia seguinte,beber,festa
2Karaokê:cantar,microfone,música,letra,desafinado
2Balada:festa,dançar,noite,DJ,música
3Open bar:bebida,liberada,festa,pagar,drink
2Selfie:foto,celular,câmera,frontal,postar
3Vaquinha:dinheiro,juntar,todos,pagar,dividir
2Carnaval:fantasia,bloco,samba,folia,fevereiro
3Despedida de solteiro:casamento,noivo,festa,amigos,último
2Uber:carro,motorista,aplicativo,corrida,viagem
2Casamento:noiva,igreja,aliança,festa,vestido
3Amigo secreto:presente,sorteio,Natal,revelar,papel
1Churrasqueira:carne,fogo,carvão,grelha,espeto
2After:festa,depois,madrugada,continuar,balada
2Foto em grupo:todo mundo,selfie,sorrir,celular,apertar
3Saideira:última,cerveja,bar,conta,ir embora`},
marcas:{n:'Marcas e apps',l:`1Coca-Cola:refrigerante,vermelho,garrafa,gelada,Pepsi
2Havaianas:chinelo,sandália,praia,borracha,pé
2iFood:comida,entrega,aplicativo,pedido,motoboy
1WhatsApp:mensagem,celular,áudio,grupo,verde
1Instagram:foto,stories,seguidores,curtir,rede
2Google:pesquisar,internet,buscar,site,Gmail
3Nubank:roxo,banco,cartão,conta,aplicativo
2Spotify:música,playlist,ouvir,aplicativo,podcast
3Lego:peças,montar,brinquedo,bloco,encaixar
2McDonald's:lanche,Big Mac,batata,palhaço,M
3Mercado Livre:comprar,site,entrega,amarelo,vender
2TikTok:vídeo,dança,curto,aplicativo,viral
1Uno:cartas,mais quatro,cor,jogo,última
2Amazon:comprar,entrega,Alexa,internet,caixa
2Airbnb:casa,aluguel,viagem,hospedar,anfitrião
3Bluetooth:fone,conectar,sem fio,celular,parear`},
musica:{n:'Música',l:`1Samba:Carnaval,pandeiro,escola,ritmo,Rio
2Sertanejo:viola,dupla,caipira,Gusttavo Lima,modão
2Funk:baile,MC,favela,batida,dançar
2Pagode:roda,cavaquinho,samba,Thiaguinho,cerveja
3Bossa nova:Tom Jobim,violão,Ipanema,João Gilberto,suave
2Guitarra:rock,cordas,elétrica,tocar,solo
3Forró:sanfona,nordeste,São João,dançar,zabumba
1Show:palco,cantor,ingresso,plateia,música
3Playlist:músicas,lista,Spotify,ouvir,sequência
2Microfone:cantar,falar,som,voz,palco
1Violão:corda,tocar,madeira,acorde,instrumento
2Refrão:música,repetir,cantar,parte,letra
2Bateria:tocar,baqueta,tambor,banda,barulho
3Afinado:cantar,voz,nota,tom,instrumento`},
animais:{n:'Animais',l:`1Cachorro:latir,pet,au au,dono,osso
1Gato:miau,pet,bigode,felino,rato
2Girafa:pescoço,alta,manchas,savana,África
2Pinguim:gelo,frio,preto e branco,ave,Antártida
2Tubarão:mar,dentes,peixe,barbatana,perigo
3Bicho-preguiça:lento,árvore,dormir,devagar,garras
2Papagaio:falar,ave,verde,repetir,penas
3Camaleão:cor,mudar,lagarto,língua,disfarce
2Capivara:roedor,rio,grande,Curitiba,água
1Elefante:tromba,grande,África,orelha,cinza
1Galo:cantar,manhã,crista,galinha,fazenda
2Polvo:tentáculo,mar,oito,braços,tinta
2Pavão:pena,cauda,azul,abrir,bonito
3Ornitorrinco:bico,ovo,Austrália,mamífero,estranho`}
};
const NP_CARDS=[];
for(const [c,o] of Object.entries(NP_CATS)){for(const line of o.l.split('\n')){const d=+line[0];const [w,f]=line.slice(1).split(':');NP_CARDS.push({w,f:f.split(','),c,d})}}

// Quem Sou Eu: "Nome|apelido|outro"
const QS_CATS={
famosos:{n:'Famosos do Brasil',l:'Anitta;Neymar|neymar jr;Pelé;Xuxa;Silvio Santos;Ivete Sangalo|ivete;Gisele Bündchen|gisele;Ayrton Senna|senna;Roberto Carlos;Luciano Huck|huck;Ana Maria Braga;Galvão Bueno|galvao;Casimiro|casimiro miguel|cazé;Whindersson Nunes|whindersson;Marília Mendonça;Gusttavo Lima|gustavo lima;Ronaldinho Gaúcho|ronaldinho;Faustão|fausto silva;Vini Jr.|vinicius junior|vini jr|vinicius jr;Marta;Rebeca Andrade|rebeca;Ludmilla;Caetano Veloso|caetano;Gilberto Gil;Fernanda Montenegro;Wagner Moura;Zeca Pagodinho|zeca;Pabllo Vittar|pabllo'},
gringos:{n:'Famosos do mundo',l:'Taylor Swift;Messi|lionel messi;Cristiano Ronaldo|cr7;Michael Jackson;Elon Musk|musk;Beyoncé;Lady Gaga;Albert Einstein|einstein;Barack Obama|obama;Leonardo DiCaprio|dicaprio;Rihanna;Shakira;Elvis Presley|elvis;Freddie Mercury;Bob Marley;Usain Bolt;Serena Williams;Steve Jobs;Bill Gates;Madonna;Mr. Bean|mister bean;Charlie Chaplin|chaplin'},
personagens:{n:'Personagens',l:'Batman;Homem-Aranha|homem aranha|spiderman|spider-man;Shrek;Mickey Mouse|mickey;Harry Potter;Bob Esponja;Chaves;Mônica;Cebolinha;Pikachu;Super Mario|mario;Darth Vader;Elsa;Homer Simpson|homer;Scooby-Doo|scooby;Sherlock Holmes|sherlock;James Bond|007;Super-Homem|superman;Coringa|joker;Hulk;Pinóquio;Cinderela;Branca de Neve;Peter Pan;Saci|saci perere;Curupira;Papai Noel;Wolverine;Barbie;Buzz Lightyear|buzz'},
animais:{n:'Animais',l:'Girafa;Elefante;Pinguim;Canguru;Tubarão;Polvo;Capivara;Bicho-preguiça|preguica;Tamanduá;Flamingo;Coruja;Jacaré;Camelo;Zebra;Panda;Golfinho;Leão;Tartaruga;Abelha;Morcego;Ornitorrinco;Arara;Lhama;Tatu'},
objetos:{n:'Objetos',l:'Geladeira;Guarda-chuva;Escova de dente;Controle remoto;Travesseiro;Óculos;Liquidificador;Ventilador;Cadeira de praia;Celular;Violão;Martelo;Bicicleta;Relógio;Panela de pressão;Fone de ouvido;Chinelo;Mochila;Vassoura;Caneta'},
profissoes:{n:'Profissões',l:'Bombeiro;Astronauta;Médico;Professor;Palhaço;Dentista;Piloto de avião|piloto;Chef de cozinha|chef|cozinheiro;Policial;Agrônomo;Fotógrafo;Jogador de futebol|jogador;Youtuber;Salva-vidas;Árbitro de futebol|arbitro|juiz;Mágico;Detetive;Padeiro;Veterinário;Influenciador'},
comidas:{n:'Comidas',l:'Pizza;Brigadeiro;Feijoada;Coxinha;Sushi;Pão de queijo;Açaí;Hambúrguer;Pastel;Lasanha;Tapioca;Churros;Pamonha;Pipoca;Picanha;Strogonoff;Pudim;Miojo;Acarajé;Moqueca'},
tv:{n:'Novelas e TV',l:'Nazaré Tedesco|nazare;Carminha;Odete Roitman|odete;Seu Madruga|madruga;Chapolin Colorado|chapolin;Didi Mocó|didi;Professor Girafales|girafales;Dona Florinda|florinda;Kiko;Emília|emilia;Visconde de Sabugosa|visconde;Sítio do Picapau Amarelo|sitio;Big Brother Brasil|bbb|big brother;Jornal Nacional;Domingão;Chaves;Pantanal;Tieta;Os Trapalhões|trapalhoes;A Grande Família|grande familia'},
agro:{n:'Agro',l:'Trator;Colheitadeira;Soja;Milho;Café;Vaca;Boi;Cavalo;Galinha;Espantalho;Pivô de irrigação|pivo|pivo central;Silo;Agrônomo;Peão de rodeio|peao;Fazendeiro;Drone;Cana-de-açúcar|cana;Algodão;Laranja;Porco;Rally da Safra'},
marcas:{n:'Marcas',l:'Coca-Cola|coca;Nike;Havaianas;iFood;Nubank;Netflix;Google;Apple;McDonald\'s|mcdonalds|mc donalds;Natura;Guaraná Antarctica|guarana;Uber;Instagram;WhatsApp;TikTok;Spotify;Lego;Disney;Amazon;Magazine Luiza|magalu'},
road:{n:'Road to America',l:'Mickey Mouse|mickey;Castelo da Cinderela;Magic Kingdom;Epcot;Animal Kingdom;Hollywood Studios;Universal Studios|universal;Islands of Adventure;Minions;Harry Potter (Universal)|harry potter;Outlet;Walmart;Target;Disney Springs;Orlando;Miami;Montanha-russa|montanha russa;Fogos de artifício|fogos;Coxa de peru|turkey leg;Mala de viagem|mala;Passaporte;Aeroporto;Uber;Starbucks;Costco;Dólar;Fila;Lightning Lane|fast pass;Cheesecake Factory;Kennedy Space Center|nasa'}
};
for(const o of Object.values(QS_CATS))o.c=o.l.split(';');

// Eu Duvido: v = verdade? e = explicação curta
const ED_CATS={ciencia:'Ciência',animais:'Animais',brasil:'Brasil',esporte:'Esporte',comida:'Comida e plantas',mundo:'Mundo',agro:'Agro'};
const ED_FACTS=[
['animais',1,'O polvo tem três corações.','Dois bombeiam sangue para as brânquias e um para o resto do corpo.'],
['animais',1,'O sangue do polvo é azul.','A hemocianina, rica em cobre, deixa o sangue azulado.'],
['animais',1,'Os flamingos ficam cor-de-rosa por causa do que comem.','Os pigmentos de algas e crustáceos tingem as penas.'],
['animais',1,'Coalas podem dormir cerca de 20 horas por dia.','A dieta de eucalipto dá pouca energia, então eles dormem muito.'],
['animais',1,'Tubarões existem há mais tempo que as árvores.','Tubarões surgiram há uns 450 milhões de anos; árvores, há uns 385 milhões.'],
['animais',1,'A girafa tem o mesmo número de vértebras no pescoço que um ser humano.','São sete — só que bem maiores.'],
['animais',1,'Gatos têm mais ossos que seres humanos adultos.','Um gato tem cerca de 230 a 250 ossos; um adulto humano tem 206.'],
['animais',0,'O avestruz enterra a cabeça na areia quando sente medo.','Mito: ele abaixa a cabeça para virar os ovos no ninho, que fica no chão.'],
['animais',0,'O peixinho-dourado tem memória de só 3 segundos.','Estudos mostram que eles lembram de coisas por meses.'],
['animais',0,'Morcegos são cegos.','Morcegos enxergam; muitos usam também a ecolocalização.'],
['animais',0,'Touros ficam furiosos com a cor vermelha.','Eles reagem ao movimento da capa, não à cor.'],
['animais',0,'O elefante é o único mamífero que não consegue pular.','Rinocerontes e hipopótamos adultos também não pulam.'],
['ciencia',1,'Bananas são levemente radioativas.','Elas têm potássio-40, em quantidade inofensiva.'],
['ciencia',1,'Em Vênus, um dia dura mais que um ano.','Vênus gira tão devagar que uma volta nele mesmo leva mais que a volta ao redor do Sol.'],
['ciencia',1,'Um ano em Marte dura cerca de 687 dias terrestres.','Marte está mais longe do Sol e demora mais para completar a órbita.'],
['ciencia',1,'O som não se propaga no vácuo.','O som precisa de um meio, como ar ou água, para viajar.'],
['ciencia',1,'A Torre Eiffel fica alguns centímetros mais alta no verão.','O ferro dilata com o calor.'],
['ciencia',0,'Usamos só 10% do nosso cérebro.','Mito: exames mostram atividade em praticamente todo o cérebro.'],
['ciencia',0,'Um raio nunca cai duas vezes no mesmo lugar.','Prédios altos levam vários raios por ano.'],
['ciencia',0,'Cabelo e unha continuam crescendo depois da morte.','A pele se retrai e dá essa impressão.'],
['ciencia',0,'Chiclete engolido fica 7 anos no estômago.','Ele não é digerido, mas sai do corpo em poucos dias.'],
['ciencia',0,'A Grande Muralha da China dá para ver da Lua a olho nu.','Ela é comprida, mas estreita demais para ser vista de lá.'],
['ciencia',0,'O Monte Everest é a montanha mais alta medida da base ao topo.','Da base ao topo, o Mauna Kea, no Havaí, é maior; o Everest é o mais alto em relação ao nível do mar.'],
['brasil',1,'Brasília foi inaugurada em 1960.','A inauguração foi em 21 de abril de 1960.'],
['brasil',1,'O Rio de Janeiro já foi a sede da Coroa portuguesa.','A família real portuguesa governou o império a partir do Rio entre 1808 e 1821.'],
['brasil',1,'O Brasil faz fronteira com todos os países da América do Sul, menos Chile e Equador.','São dez vizinhos — ficam de fora só Chile e Equador.'],
['brasil',1,'Florianópolis tem mais de 40 praias.','A ilha tem cerca de 42 praias.'],
['brasil',1,'Treze Tílias, em Santa Catarina, é conhecida como o “Tirol brasileiro”.','A cidade foi colonizada por imigrantes austríacos.'],
['brasil',1,'O guaraná é uma planta nativa da Amazônia.','Os povos indígenas da região já usavam o guaraná muito antes do refrigerante.'],
['brasil',0,'A Amazônia produz 20% do oxigênio do planeta.','A floresta consome quase todo o oxigênio que produz; o saldo é perto de zero.'],
['brasil',0,'O Brasil faz fronteira com todos os países da América do Sul.','Chile e Equador não fazem fronteira com o Brasil.'],
['esporte',1,'O Uruguai venceu a primeira Copa do Mundo, em 1930.','O Uruguai foi sede e campeão.'],
['esporte',1,'O Brasil é a única seleção que jogou todas as Copas do Mundo.','O Brasil esteve em todas as edições masculinas.'],
['esporte',1,'Pelé fez mais de mil gols na carreira.','Ele marcou o milésimo gol em 1969, no Maracanã.'],
['esporte',0,'O Brasil ganhou a Copa do Mundo de 1990.','Em 1990 a campeã foi a Alemanha Ocidental.'],
['esporte',0,'Uma partida de futebol oficial tem dois tempos de 50 minutos.','São dois tempos de 45 minutos, mais os acréscimos.'],
['comida',1,'O tomate é, botanicamente, uma fruta.','Ele vem da flor e carrega as sementes.'],
['comida',1,'A banana é, botanicamente, uma baga.','Banana se encaixa na definição de baga.'],
['comida',1,'O amendoim não é uma noz: é uma leguminosa.','Ele é parente do feijão e da soja.'],
['comida',1,'O mel praticamente não estraga.','Já encontraram mel comestível em tumbas do antigo Egito.'],
['comida',1,'A alface é da mesma família do girassol.','As duas são da família das asteráceas.'],
['comida',0,'O morango é, botanicamente, uma baga.','As “sementes” por fora são os frutos de verdade; a parte vermelha não é uma baga.'],
['comida',0,'No caju, a castanha é o pseudofruto e a parte carnuda é o fruto.','É o contrário: a castanha é o fruto; a parte carnuda é o pseudofruto.'],
['comida',0,'Comer manga com leite faz mal.','Mito antigo, sem base científica.'],
['comida',0,'O café é a segunda mercadoria mais negociada do mundo, depois do petróleo.','Mito: várias commodities são mais negociadas que o café.'],
['comida',0,'A receita original da Coca-Cola era verde.','Ela sempre foi escura, por causa do caramelo.'],
['mundo',1,'A capital da Austrália é Camberra.','Não é Sydney nem Melbourne.'],
['mundo',1,'Nova York já se chamou Nova Amsterdã.','Era uma colônia holandesa antes de passar para os ingleses.'],
['mundo',1,'O mandarim é a língua com mais falantes nativos do mundo.','Ele tem mais falantes nativos que qualquer outra língua.'],
['mundo',1,'O Japão tem mais de 6 mil ilhas.','Uma contagem oficial de 2023 chegou a mais de 14 mil ilhas.'],
['mundo',0,'Napoleão era muito baixo para a época dele.','Ele tinha altura comum para a época; o mito vem de diferenças entre unidades de medida.'],
['mundo',0,'Os vikings usavam capacetes com chifres.','A imagem surgiu no século 19, em óperas e pinturas.'],
['mundo',0,'A capital do Canadá é Toronto.','A capital é Ottawa.'],
['agro',1,'O Brasil é o maior produtor de soja do mundo.','O Brasil passou os Estados Unidos e lidera a produção.'],
['agro',1,'O Brasil é o maior produtor e exportador de café do mundo.','O país lidera há mais de um século.'],
['agro',1,'O algodão é da mesma família do hibisco.','Os dois são malváceas.'],
['agro',1,'Já existiam cenouras roxas antes de a cenoura laranja se popularizar.','As cenouras roxas e amarelas são mais antigas.'],
['agro',0,'A soja é uma planta nativa do Brasil.','A soja veio da Ásia, da região da China.'],
['animais',1,'O coração da baleia-azul é o maior do reino animal.','Ele pode pesar centenas de quilos.'],
['animais',1,'Por baixo do pelo branco, o urso-polar tem pele preta.','A pele escura ajuda a absorver o calor do sol.'],
['animais',1,'Formigas não têm pulmões.','Elas respiram por pequenos orifícios espalhados pelo corpo.'],
['animais',1,'No cavalo-marinho, é o macho que carrega os filhotes.','A fêmea deposita os ovos numa bolsa do macho.'],
['animais',1,'Corujas não conseguem mexer os olhos dentro das órbitas.','Por isso giram tanto a cabeça.'],
['animais',0,'Camelos guardam água nas corcovas.','As corcovas guardam gordura, não água.'],
['animais',0,'Cachorros enxergam só em preto e branco.','Eles veem cores, só que menos que os humanos.'],
['ciencia',1,'Diamante e grafite são feitos do mesmo elemento.','Os dois são carbono puro, organizado de jeitos diferentes.'],
['ciencia',1,'A luz do Sol leva cerca de 8 minutos para chegar à Terra.','São uns 150 milhões de quilômetros de viagem.'],
['ciencia',1,'Um raio é mais quente que a superfície do Sol.','O canal de um raio chega a cerca de 30 mil graus.'],
['ciencia',1,'A água do mar ferve numa temperatura um pouco mais alta que a água doce.','O sal dissolvido eleva o ponto de ebulição.'],
['ciencia',0,'O sangue nas nossas veias é azul.','O sangue é sempre vermelho; as veias só parecem azuis através da pele.'],
['ciencia',0,'O vidro é um líquido que escorre bem devagar.','Mito: vidros antigos são irregulares porque eram fabricados assim.'],
['brasil',1,'O Brasil tem 26 estados e um Distrito Federal.','São 27 unidades da federação.'],
['brasil',1,'A Ponte Hercílio Luz, em Florianópolis, foi inaugurada em 1926.','É um dos cartões-postais da Ilha.'],
['brasil',0,'Brasília foi a primeira capital do Brasil.','A primeira capital foi Salvador; depois veio o Rio de Janeiro.'],
['brasil',0,'A Floresta Amazônica fica só no Brasil.','Ela se espalha por nove países da América do Sul.'],
['esporte',1,'O Brasil é pentacampeão mundial de futebol masculino.','Títulos em 1958, 1962, 1970, 1994 e 2002.'],
['esporte',1,'Ayrton Senna foi tricampeão mundial de Fórmula 1.','Campeão em 1988, 1990 e 1991.'],
['esporte',1,'A primeira Copa do Mundo no Brasil foi em 1950.','Foi a Copa do Maracanaço.'],
['esporte',0,'O vôlei de praia foi inventado no Brasil.','Ele surgiu na Califórnia, nos Estados Unidos.'],
['esporte',0,'Michael Phelps ganhou 10 ouros numa única Olimpíada.','O recorde dele numa única edição é 8 ouros, em Pequim 2008.'],
['comida',1,'O chocolate é feito da semente do cacau.','As sementes são fermentadas, secas e torradas.'],
['comida',1,'O polvilho do pão de queijo vem da mandioca.','É o amido extraído da mandioca.'],
['comida',0,'A batata-doce é um tipo de batata comum.','São de famílias diferentes de plantas.'],
['comida',0,'O brigadeiro foi inventado na Itália.','O brigadeiro é uma criação brasileira dos anos 1940.'],
['mundo',1,'A Rússia tem mais de dez fusos horários.','São 11 fusos.'],
['mundo',1,'O Vaticano é o menor país do mundo.','Tem menos de meio quilômetro quadrado.'],
['mundo',0,'A Estátua da Liberdade foi um presente da Inglaterra aos Estados Unidos.','O presente foi da França.'],
['agro',1,'O Brasil é o maior exportador de carne bovina do mundo.','O país lidera as exportações mundiais.'],
['agro',1,'O Brasil é o maior produtor de laranja do mundo.','Boa parte vira suco exportado.'],
['agro',1,'Do caldo da cana-de-açúcar sai o etanol que abastece carros.','O Brasil é pioneiro no etanol de cana.'],
['agro',1,'O estômago da vaca tem quatro compartimentos.','Rúmen, retículo, omaso e abomaso.'],
['agro',0,'O milho é uma planta nativa da Europa.','O milho foi domesticado no México.'],
['agro',0,'O café é uma planta nativa do Brasil.','O café vem da Etiópia, na África.'],
['agro',0,'O milho-pipoca é o mesmo milho da pamonha, só que seco.','A pipoca é de uma variedade própria, de casca dura.'],
['animais',0,'O número de pintas da joaninha mostra a idade dela.','As pintas dependem da espécie, não da idade.'],
['animais',0,'O maior animal terrestre é o hipopótamo.','É o elefante-africano.'],
['animais',0,'Os pinguins vivem no Polo Norte.','Quase todos vivem no Hemisfério Sul.'],
['animais',0,'Aranhas são insetos.','São aracnídeos: têm oito patas. Insetos têm seis.'],
['ciencia',0,'Faz calor no verão porque a Terra fica mais perto do Sol.','As estações vêm da inclinação do eixo da Terra.'],
['ciencia',0,'Água pura é ótima condutora de eletricidade.','Quem conduz bem são os sais dissolvidos nela.'],
['ciencia',0,'Júpiter é o planeta mais quente do Sistema Solar.','É Vênus, com mais de 450 °C na superfície.'],
['ciencia',0,'Um adulto tem mais ossos que um bebê.','O bebê nasce com mais: vários ossos se juntam até sobrarem 206.'],
['brasil',0,'O maior estado do Brasil em área é o Pará.','É o Amazonas. O Pará vem em segundo.'],
['brasil',0,'O Pico da Neblina fica em Minas Gerais.','Fica no Amazonas, perto da Venezuela.'],
['brasil',0,'O rio São Francisco nasce na Bahia.','Nasce em Minas Gerais, na Serra da Canastra.'],
['brasil',1,'Santa Catarina é o menor estado da região Sul.','É menor que o Paraná e que o Rio Grande do Sul.'],
['brasil',1,'O Acre já pertenceu à Bolívia.','Passou ao Brasil em 1903, com o Tratado de Petrópolis.'],
['esporte',0,'O basquete foi inventado na Inglaterra.','Foi criado nos Estados Unidos, em 1891.'],
['esporte',0,'Uma maratona tem 50 quilômetros.','São 42,195 quilômetros.'],
['esporte',0,'Os furinhos da bola de golfe são só enfeite.','Eles fazem a bola voar bem mais longe.'],
['esporte',0,'Um time de vôlei de quadra joga com sete pessoas.','São seis de cada lado.'],
['comida',0,'O abacaxi dá em árvore.','Ele cresce perto do chão, no meio das folhas da planta.'],
['comida',0,'Chocolate branco leva massa de cacau.','Ele leva manteiga de cacau, mas não a massa.'],
['comida',0,'Todo sushi leva peixe cru.','Sushi tem a ver com o arroz temperado. O peixe é opcional.'],
['comida',0,'A pizza havaiana foi inventada no Havaí.','Foi criada no Canadá, em 1962.'],
['mundo',0,'O Saara é o maior deserto do mundo, contando os gelados.','A Antártida é maior: lá quase não chove nem neva.'],
['mundo',0,'A Turquia fica toda na Europa.','A maior parte do país fica na Ásia.'],
['mundo',0,'O Egito é o país com mais pirâmides no mundo.','O Sudão tem mais pirâmides que o Egito.'],
['mundo',0,'O rio Nilo fica na Ásia.','Fica na África.'],
['mundo',1,'Existe uma cidade grande que fica em dois continentes.','Istambul, na Turquia, tem uma parte na Europa e outra na Ásia.'],
['agro',0,'O trator foi inventado no Brasil.','Os primeiros surgiram nos Estados Unidos, no fim do século 19.'],
['agro',0,'Galinha só bota ovo se tiver um galo por perto.','Ela bota sem galo. Só não nasce pintinho.'],
['agro',0,'Ovo de casca marrom é mais nutritivo que o de casca branca.','A cor da casca depende da raça da galinha.'],
['agro',0,'Arroz só pode ser plantado em terreno alagado.','Existe também o arroz de sequeiro, plantado em solo seco.'],
['agro',0,'A maior parte da soja vira comida direto para as pessoas.','A maior parte vira farelo, para ração animal, e óleo.'],
['agro',1,'Mato Grosso é o estado que mais produz soja no Brasil.','Ele lidera a produção nacional com folga.'],
['agro',1,'O amendoim cresce debaixo da terra.','Depois da flor, a planta empurra as vagens para dentro do solo.']
];

// Botão: times da Série A 2026
// desenho do botão: v = listras em pé, h = deitadas, d = faixa na diagonal
const BT_PAT={athletico:'v',atletico:'v',botafogo:'v',flamengo:'h',fluminense:'v',gremio:'v',vasco:'d',vitoria:'h',saopaulo:'h',bahia:'v',santos:'v'};
// cor da sigla: a do time, ou branco/preto quando não dá leitura
function btInk(a,b){const L=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]},C=(x,y)=>{x=L(x);y=L(y);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};return C(a,b)>=4?b:C(a,'#ffffff')>=C(a,'#141414')?'#ffffff':'#141414'}
const BT_TEAMS=[
['athletico','Athletico-PR','CAP','#c8102e','#141414',3],['atletico','Atlético-MG','CAM','#141414','#f2f2f2',4],
['bahia','Bahia','BAH','#1f58b5','#e30613',4],['botafogo','Botafogo','BOT','#141414','#f2f2f2',4],
['bragantino','Bragantino','RBB','#f2f2f2','#d6001c',3],['chapecoense','Chapecoense','CHA','#00843d','#f2f2f2',2],
['corinthians','Corinthians','COR','#f2f2f2','#141414',4],['coritiba','Coritiba','CFC','#00543c','#f2f2f2',3],
['cruzeiro','Cruzeiro','CRU','#1d3c8f','#f2f2f2',4],['flamengo','Flamengo','FLA','#c8102e','#141414',5],
['fluminense','Fluminense','FLU','#7a1f2b','#00613c',4],['gremio','Grêmio','GRE','#0d80bf','#141414',3],
['inter','Internacional','INT','#e2001a','#f2f2f2',4],['mirassol','Mirassol','MIR','#ffd200','#00843d',3],
['palmeiras','Palmeiras','PAL','#006437','#f2f2f2',5],['remo','Remo','REM','#0b1f4b','#f2f2f2',2],
['santos','Santos','SAN','#f2f2f2','#141414',3],['saopaulo','São Paulo','SAO','#f2f2f2','#e1261c',4],
['vasco','Vasco','VAS','#141414','#f2f2f2',3],['vitoria','Vitória','VIT','#d71920','#141414',3]
].map(([id,n,s,c1,c2,r])=>({id,n,s,c1,c2,r,p:BT_PAT[id]||'',tx:btInk(c1,c2)}));
const btTeam=id=>BT_TEAMS.find(t=>t.id===id)||BT_TEAMS[0];

