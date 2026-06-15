export const geralStatus = {
  personagens: {
    'Future Princess': {
      nome: 'Future Princess',
      estrelas: '5★',
      elemento: 'Light',
      classe: 'Tank',
      equipamento: 'Cajado, Escudo, Acessório',
      atributos: [
        'Atk: 1.636',
        'HP: 92K',
        'Def: 296',
        'Entrada de Cartão: 2',
        'Básico Resistência: -30%',
        'Escuro Resistência: 30%'
      ],
      partyBuffs: [
        '[Partido] HP +40%',
        '+17,0% de Dano de Habilidade'
      ]
    },

    Miya: {
      nome: 'Miya',
      estrelas: '5★',
      elemento: 'Fire',
      classe: 'Support',
      equipamento: 'Cesta, Acessório',
      atributos: [
        'Atk: 1.837',
        'Chance de Ocorr. Crít: 3,0%',
        'HP: 83K',
        'Def: 363',
        'Curar: 1.921',
        'Entrada de Cartão: 2',
        'Água Resistência: -30%',
        'Terra Resistência: 30%'
      ],
      partyBuffs: [
        '[Partido] Dano da Habilidade +90,0%',
        '+5,0% aumenta escudo no início da batalha'
      ]
    },

    Beth: {
      nome: 'Beth',
      estrelas: '5★',
      elemento: 'Dark',
      classe: 'Warrior',
      equipamento: 'Espada de duas mãos, Acessório',
      atributos: [
        'Atk: 1.795',
        'HP: 83K',
        'Def: 431',
        'Entrada de Cartão: 2',
        'Básico Resistência: 30%',
        'Claro Resistência: -30%'
      ],
      partyBuffs: [
        '[Partido] Dano Corporal +50,0%',
        '+4,0% de Dano de Habilidade',
        '+2,0% Recupera HP em morte do inimigo'
      ]
    },

    'Beth 6★': {
      nome: 'Beth 6★',
      estrelas: '6★',
      elemento: 'Dark',
      classe: 'Warrior',
      equipamento: 'Espada de duas mãos, Acessório',
      atributos: [
        'Atk: 2.161',
        'HP: 105K',
        'Def: 505',
        'Entrada de Cartão: 2',
        'Básico Resistência: 30%',
        'Claro Resistência: -30%'
      ],
      partyBuffs: [
        '[Partido] Dano Corporal +55,0%',
        '+4,0% de Dano de Habilidade',
        '+2,0% Recupera HP em morte do inimigo'
      ]
    },

    Gabriela: {
      nome: 'Gabriela',
      estrelas: '5★',
      elemento: 'Light',
      classe: 'Support',
      equipamento: 'Arco, Acessório',
      atributos: [
        'Atk: 1.921',
        'HP: 81K',
        'Def: 325',
        'Curar: 1.698',
        'Entrada de Cartão: 2',
        'Básico Resistência: -30%',
        'Escuro Resistência: 30%'
      ],
      partyBuffs: [
        '[Partido] Chance de Acerto Crítico +40,0%',
        'Velocidade de Regeneração da Habilidade +4,0%',
        '+5,0% aumenta escudo no início da batalha',
        '+10,0% de Dano de Habilidade'
      ]
    },

    'Gabriela 6★': {
      nome: 'Gabriela 6★',
      estrelas: '6★',
      elemento: 'Light',
      classe: 'Support',
      equipamento: 'Arco, Acessório',
      atributos: [
        'Atk: 2.352',
        'HP: 102K',
        'Def: 381',
        'Curar: 1.783',
        'Entrada de Cartão: 2',
        'Básico Resistência: -30%',
        'Escuro Resistência: 30%'
      ],
      partyBuffs: [
        '[Partido] Chance de Acerto Crítico +40,0%',
        'Velocidade de Regeneração da Habilidade +4,0%',
        '+5,0% aumenta escudo no início da batalha',
        '+10,0% de Dano de Habilidade',
        '[Partido] Multiplicador de Acerto Crítico +20,0%'
      ]
    }
  },

  equipamentos: {
    arma1: {
      nome: 'Liberator',
      tipo: 'Épico Cajado',
      dps: '5.481-6.018',
      atributos: [
        'Claro Atk: 1740-1911',
        'Chance de Ocorr. Crít: 5,0%',
        'Veloc. de Reg. de Hab. da Arma +20,0%',
        'Hab. de Dano +15,0%',
        'HP +20,0%'
      ],
      exclusivo: [
        '[Futura Princesa apenas]',
        'Ao acertar, causa 30% de DPS como dano corpo a corpo adicional com 40% de chance.',
        'Além disso, ela recupera seu próprio HP em 2% e o HP de outros aliados em 6%.',
        'Ao usar Tempestade do Tempo e do Espaço, o Atk dos aliados aumenta em 20% por 8 segundos.'
      ],
      skill: [
        'Tempestade de tempo e espaço Nvl.3',
        'Atk: 180% DPS',
        'Tempo de Reg.: 13,5 segundos',
        'Cria uma tempestade gigante de tempos espaço. Coloca os inimigos no estado Machucado.'
      ],
      extras: [
        'Nível de Habilidade de Arma +4',
        '[Quebra Limite Obrigatória 5] Atk +10,0%',
        '[Opção de Gravação Exclusiva] Atk +15,0%',
        'HP +15,0%',
        'HP +15,0%',
        'Sub-opção: Def +15,0%'
      ]
    },

    arma2: {
      nome: 'Shangri La',
      tipo: 'Épico Cesta',
      dps: '5.275-5.793',
      atributos: [
        'Fogo Atk: 1293-1420',
        'Curar: 2590',
        'Chance de Ocorr. Crít: 2,0%',
        'Curar +20,0%',
        'Hab. de Dano +20,0%',
        'HP +16,0%'
      ],
      exclusivo: [
        '[Miya, exorcista apenas]',
        'Ao receber o impacto do Vento da Paixão, inflige dano extra de 20% DPS.',
        'Caso haja um membro do Partinho a caminho, restaura o partido com 10% de Cura.'
      ],
      skill: [
        'Soprando as chamas Nvl.3',
        'Atk: 220% DPS',
        'Tempo de Reg.: 8,4 segundos',
        'Joga ventiladores ardentes em três direções e depois os puxa de volta. Coloca os inimigos no estado no ar.'
      ],
      extras: [
        'Nível de Habilidade de Arma +3',
        '[Quebra Limite Obrigatória 5] Atk +10,0%',
        '[Opção de Gravação Exclusiva] Atk +15,0%',
        'HP +15,0%',
        'Recuperação +15,0%',
        'Sub-opção: Def +16,0%'
      ]
    },

    arma16: {
      nome: 'Magnífica',
      tipo: 'Épico Arco',
      dps: '5.843-6.416',
      atributos: [
        'Claro Atk: 2782-3055',
        'Curar: 2578',
        'Chance de Ocorr. Crít: 5,0%',
        'Curar +20,0%',
        'Veloc. de Reg. de Hab. da Arma +18,0%',
        'HP +18,0%'
      ],
      exclusivo: [
        '[Arcanjo Gabriela apenas]',
        'Ao usar o Som do Céu, causa 30% de dano a cada 2 segundos e reduz imediatamente a resistência de tipo leve.',
        'Restaura o HP dos aliados no Santuário em 100% de Cura.'
      ],
      skill: [
        'Santuário Nvl.1',
        'Atk: 180% DPS',
        'Tempo de Reg.: 9,4 segundos',
        'Convoca um santuário sagrado. Deixa os inimigos no estado Luzido.'
      ],
      extras: [
        'Nível de Habilidade de Arma +4',
        '[Quebra Limite Obrigatória 5] Atk +10,0%',
        '[Opção de Gravação Exclusiva] Atk +15,0%',
        'HP +15,0%',
        '+45,0% de Dano de Habilidade',
        'Sub-opção: Def +16,0%'
      ]
    },

    arma33: {
      nome: 'Predador',
      tipo: 'Épico Espada de duas mãos',
      dps: '10.027-11.010',
      atributos: [
        'Escuro Atk: 3714-4078',
        'Chance de Ocorr. Crít: 8,0%',
        'Def: 144-158',
        'Hab. de Dano +20,0%',
        'HP +20,0%',
        'Def +16,0%'
      ],
      exclusivo: [
        '[Beth, a Maga das Trevas apenas]',
        'No golpe Esmagamento Negro, diminui a resistência do tipo Escura em 30% por 3 segundos.',
        'Gera um escudo de 10% do dano causado aos inimigos.'
      ],
      skill: [
        'Ataque Predador Nvl.1',
        'Atk: 140% DPS',
        'Tempo de Reg.: 8,4 segundos',
        'Salta no ar e bate a espada de duas mãos no chão causando danos ao redor da área. Deixa os inimigos em estado reduzido.'
      ],
      extras: [
        'Nível de Habilidade de Arma +4',
        '[Quebra Limite Obrigatória 5] Atk +15,0%',
        '[Opção de Gravação Exclusiva] Atk +15,0%',
        'HP +15,0%',
        'HP +15,0%',
        'Sub-opção: Veloc. de Reg. de Hab. da Arma +8,0%'
      ]
    },

    arma34: {
      nome: 'Magnífica 6★',
      tipo: 'Épico Arco',
      dps: '8.179-8.981',
      atributos: [
        'Claro Atk: 3895-4277',
        'Curar: 3643',
        'Chance de Ocorr. Crít: 5,0%',
        'Curar +20,0%',
        'Veloc. de Reg. de Hab. da Arma +18,0%',
        'HP +18,0%'
      ],
      exclusivo: [
        '[Arcanjo Gabriela apenas]',
        'Ao usar o Som do Céu, causa 30% de dano a cada 2 segundos e reduz imediatamente a resistência de tipo leve.',
        'Restaura o HP dos aliados no Santuário em 100% de Cura.'
      ],
      skill: [
        'Santuário Nvl.1',
        'Atk: 180% DPS',
        'Tempo de Reg.: 9,4 segundos',
        'Convoca um santuário sagrado. Deixa os inimigos no estado Luzido.'
      ],
      extras: [
        'Nível de Habilidade de Arma +4',
        '[Quebra Limite Obrigatória 5] Atk +15,0%',
        '[Opção de Gravação Exclusiva] Atk +15,0%',
        'HP +15,0%',
        '+45,0% de Dano de Habilidade',
        'Sub-opção: Def +16,0%'
      ]
    }
  }
}