"use strict";
const PALETTES = {
    'Original royal': { colors: { title: '#f7ecd5', text: '#ffffff', panel: '#1d1540', band: '#1d1328', plate: '#2a2064', bullet: '#9a6cc8', frame: '' }, bg: { mode: 'original', c1: '#2b1a55', c2: '#0d0b38', c3: '#35196a' } },
    'Emerald': { colors: { title: '#f3e7b8', text: '#ffffff', panel: '#06291f', band: '#041c15', plate: '#0d4a37', bullet: '#d9b55a', frame: '' }, bg: { mode: 'gradient', c1: '#0e5a43', c2: '#04201a', c3: '#0b4a39' } },
    'Wine and gold': { colors: { title: '#fbe3b0', text: '#ffffff', panel: '#33091a', band: '#230612', plate: '#5b1230', bullet: '#e0a94f', frame: '' }, bg: { mode: 'gradient', c1: '#6a1638', c2: '#24050f', c3: '#4a0f2a' } },
    'Midnight silver': { colors: { title: '#e6efff', text: '#ffffff', panel: '#0a1a33', band: '#061224', plate: '#17355f', bullet: '#7fb0ee', frame: '#b9c3d4' }, bg: { mode: 'gradient', c1: '#153a6b', c2: '#040b17', c3: '#10294d' } },
    'Ivory day': { colors: { title: '#3a1d5c', text: '#20142f', panel: '#e9ddc6', band: '#dccba8', plate: '#ead9b4', bullet: '#7a3fa8', frame: '' }, bg: { mode: 'gradient', c1: '#fffaf0', c2: '#f4ead6', c3: '#fdf6e6' } },
    'Ocean teal': { colors: { title: '#d6fbf5', text: '#ffffff', panel: '#06303a', band: '#042129', plate: '#0c5563', bullet: '#4fd1c5', frame: '' }, bg: { mode: 'gradient', c1: '#0f6b78', c2: '#04222c', c3: '#0b4b5c' } },
    'Sunset orange': { colors: { title: '#ffe6c2', text: '#ffffff', panel: '#3a140c', band: '#2a0d08', plate: '#7a2c14', bullet: '#ffad5c', frame: '' }, bg: { mode: 'gradient', c1: '#a4431b', c2: '#35101f', c3: '#6b1f33' } },
    'Forest': { colors: { title: '#eef3c9', text: '#ffffff', panel: '#132612', band: '#0c190b', plate: '#2c4a22', bullet: '#b7d06a', frame: '' }, bg: { mode: 'gradient', c1: '#2f5d2a', c2: '#0c1c0d', c3: '#24431f' } },
    'Royal blue and gold': { colors: { title: '#ffd978', text: '#ffffff', panel: '#0a1456', band: '#070e3d', plate: '#1a2a8f', bullet: '#f0b93c', frame: '' }, bg: { mode: 'gradient', c1: '#1f3bb3', c2: '#070d3a', c3: '#182c86' } },
    'Crimson': { colors: { title: '#fff0d8', text: '#ffffff', panel: '#3d0508', band: '#2a0305', plate: '#7d0f16', bullet: '#ff8f7a', frame: '' }, bg: { mode: 'gradient', c1: '#9b111e', c2: '#2b0306', c3: '#650a12' } },
    'Chocolate': { colors: { title: '#f6ddb4', text: '#ffffff', panel: '#2a170d', band: '#1d0f08', plate: '#533019', bullet: '#d29a5b', frame: '' }, bg: { mode: 'gradient', c1: '#5a3420', c2: '#1b0e07', c3: '#43271a' } },
    'Black and gold': { colors: { title: '#f2cf6b', text: '#ffffff', panel: '#111111', band: '#050505', plate: '#2b2414', bullet: '#d9ad3c', frame: '' }, bg: { mode: 'gradient', c1: '#1d1a12', c2: '#000000', c3: '#171309' } },
    'Rose': { colors: { title: '#ffe1ea', text: '#ffffff', panel: '#420f2a', band: '#2e0a1d', plate: '#8a2455', bullet: '#ff94bd', frame: '#d9a08c' }, bg: { mode: 'gradient', c1: '#a83267', c2: '#35081f', c3: '#741f49' } },
    'Royal Sapphire': {
    colors: { title: '#dbeafe', text: '#ffffff', panel: '#0b1f46', band: '#071530', plate: '#173d78', bullet: '#70b8ff', frame: '#91bfff' },
    bg: { mode: 'gradient', c1: '#2456a6', c2: '#071329', c3: '#15376c' }
},
'Neon Citrus': {
        colors: {
            title: '#173D35', text: '#173D35', panel: '#E8FF5A',
            band: '#52E89A', plate: '#00AFA8',
            bullet: '#D6FF45', frame: '#087D78'
        },
        bg: { mode: 'gradient', c1: '#E8FF5A', c2: '#52E89A', c3: '#00AFA8' }
    },

    'Sea Glass': {
        colors: {
            title: '#173F43', text: '#173F43', panel: '#E8FFF6',
            band: '#A4E5D8', plate: '#478F91',
            bullet: '#D5FFF0', frame: '#376F74'
        },
        bg: { mode: 'gradient', c1: '#E8FFF6', c2: '#A4E5D8', c3: '#478F91' }
    },

    'Watermelon': {
        colors: {
            title: '#541A35', text: '#541A35', panel: '#FFD6D9',
            band: '#FF547C', plate: '#4CAF78',
            bullet: '#FF8EAA', frame: '#B72D58'
        },
        bg: { mode: 'gradient', c1: '#FFD6D9', c2: '#FF547C', c3: '#4CAF78' }
    },

    'Mango Tango': {
        colors: {
            title: '#542A1D', text: '#542A1D', panel: '#FFF0AD',
            band: '#FFB52E', plate: '#F44863',
            bullet: '#FFD45C', frame: '#C63C4F'
        },
        bg: { mode: 'gradient', c1: '#FFF0AD', c2: '#FFB52E', c3: '#F44863' }
    },

    'Aurora Night': {
        colors: {
            title: '#FFFFFF', text: '#FFFFFF', panel: '#11112F',
            band: '#29267F', plate: '#37E9C0',
            bullet: '#56F5CE', frame: '#171A51'
        },
        bg: { mode: 'gradient', c1: '#11112F', c2: '#29267F', c3: '#37E9C0' }
    },

    'Midnight Bloom': {
        colors: {
            title: '#FFFFFF', text: '#FFFFFF', panel: '#12102A',
            band: '#7624B8', plate: '#F15AAB',
            bullet: '#F8B9E0', frame: '#431477'
        },
        bg: { mode: 'gradient', c1: '#12102A', c2: '#7624B8', c3: '#F15AAB' }
    },

    'Grape Soda': {
        colors: {
            title: '#32134B', text: '#32134B', panel: '#F5DEFF',
            band: '#BD62F6', plate: '#50109A',
            bullet: '#DCA6FF', frame: '#6525A0'
        },
        bg: { mode: 'gradient', c1: '#F5DEFF', c2: '#BD62F6', c3: '#50109A' }
    },

    'Peacock': {
        colors: {
            title: '#FFFFFF', text: '#FFFFFF', panel: '#075B49',
            band: '#119F9C', plate: '#3846B8',
            bullet: '#53D8C2', frame: '#133C71'
        },
        bg: { mode: 'gradient', c1: '#075B49', c2: '#119F9C', c3: '#3846B8' }
    },

    'Electric Dream': {
        colors: {
            title: '#FFFFFF', text: '#FFFFFF', panel: '#00E4C5',
            band: '#168CF5', plate: '#B44EE9',
            bullet: '#FF71D0', frame: '#3156C9'
        },
        bg: { mode: 'gradient', c1: '#00E4C5', c2: '#168CF5', c3: '#B44EE9' }
    },

    'Cherry Cola': {
        colors: {
            title: '#FFFFFF', text: '#FFFFFF', panel: '#FFE1D9',
            band: '#E85A5B', plate: '#750D28',
            bullet: '#FFB2A4', frame: '#5A1026'
        },
        bg: { mode: 'gradient', c1: '#FFE1D9', c2: '#E85A5B', c3: '#750D28' }
    },

    'Rosé Gold': {
        colors: {
            title: '#462E36', text: '#462E36', panel: '#FFF0E5',
            band: '#DCA39A', plate: '#74515C',
            bullet: '#F1C5B6', frame: '#946B74'
        },
        bg: { mode: 'gradient', c1: '#FFF0E5', c2: '#DCA39A', c3: '#74515C' }
    },

    'Steel Sky': {
        colors: {
            title: '#1D2A3A', text: '#1D2A3A', panel: '#E7EEF5',
            band: '#8D9DAD', plate: '#27394C',
            bullet: '#C9D5E0', frame: '#526477'
        },
        bg: { mode: 'gradient', c1: '#E7EEF5', c2: '#8D9DAD', c3: '#27394C' }
    },

    'Tropical Punch': {
        colors: {
            title: '#4A173C', text: '#4A173C', panel: '#FFE347',
            band: '#FF793D', plate: '#CE149D',
            bullet: '#FFB83D', frame: '#7A167B'
        },
        bg: { mode: 'gradient', c1: '#FFE347', c2: '#FF793D', c3: '#CE149D' }
    },

    'Volcanic': {
        colors: {
            title: '#FFFFFF', text: '#FFFFFF', panel: '#1C1113',
            band: '#9D1519', plate: '#FF5828',
            bullet: '#FF8B45', frame: '#591318'
        },
        bg: { mode: 'gradient', c1: '#1C1113', c2: '#9D1519', c3: '#FF5828' }
    },

    'Sunset Galaxy': {
        colors: {
            title: '#FFFFFF', text: '#FFFFFF', panel: '#FF6B6B',
            band: '#845EC2', plate: '#2C73D2',
            bullet: '#FFC1B8', frame: '#4B3B9C'
        },
        bg: { mode: 'gradient', c1: '#FF6B6B', c2: '#845EC2', c3: '#2C73D2' }
    },

    'Lime Ocean': {
        colors: {
            title: '#123D3A', text: '#123D3A', panel: '#F9F871',
            band: '#00C9A7', plate: '#0081CF',
            bullet: '#9AF5C8', frame: '#075D91'
        },
        bg: { mode: 'gradient', c1: '#F9F871', c2: '#00C9A7', c3: '#0081CF' }
    },

    'Cotton Candy': {
        colors: {
            title: '#422F65', text: '#422F65', panel: '#FFC6FF',
            band: '#B8C0FF', plate: '#9BF6FF',
            bullet: '#F4DFFF', frame: '#7777CF'
        },
        bg: { mode: 'gradient', c1: '#FFC6FF', c2: '#B8C0FF', c3: '#9BF6FF' }
    },

    'Ember Glow': {
        colors: {
            title: '#FFFFFF', text: '#FFFFFF', panel: '#2D1E2F',
            band: '#A64942', plate: '#F4A261',
            bullet: '#FFBC7B', frame: '#71343B'
        },
        bg: { mode: 'gradient', c1: '#2D1E2F', c2: '#A64942', c3: '#F4A261' }
    },

    'Forest Mist': {
        colors: {
            title: '#173B2B', text: '#173B2B', panel: '#D8F3DC',
            band: '#52B788', plate: '#1B4332',
            bullet: '#A8E6B8', frame: '#2D7652'
        },
        bg: { mode: 'gradient', c1: '#D8F3DC', c2: '#52B788', c3: '#1B4332' }
    },

    'Digital Haze': {
        colors: {
            title: '#FFFFFF', text: '#FFFFFF', panel: '#E0C3FC',
            band: '#8EC5FC', plate: '#736CED',
            bullet: '#D6D1FF', frame: '#514AB3'
        },
        bg: { mode: 'gradient', c1: '#E0C3FC', c2: '#8EC5FC', c3: '#736CED' }
    },

    'Desert Bloom': {
        colors: {
            title: '#44352E', text: '#44352E', panel: '#F6BD60',
            band: '#F28482', plate: '#84A59D',
            bullet: '#F8D4A0', frame: '#A65E62'
        },
        bg: { mode: 'gradient', c1: '#F6BD60', c2: '#F28482', c3: '#84A59D' }
    },

    'Deep Current': {
        colors: {
            title: '#FFFFFF', text: '#FFFFFF', panel: '#03045E',
            band: '#0077B6', plate: '#90E0EF',
            bullet: '#48CAE4', frame: '#023E8A'
        },
        bg: { mode: 'gradient', c1: '#03045E', c2: '#0077B6', c3: '#90E0EF' }
    },
'Lavender Dream': {
    colors: { title: '#f3e8ff', text: '#ffffff', panel: '#29143f', band: '#1c0d2c', plate: '#51306e', bullet: '#d6a8ff', frame: '#c9a7e8' },
    bg: { mode: 'gradient', c1: '#7952a8', c2: '#1c102c', c3: '#4a286b' }
},
'Blush and Champagne': {
    colors: { title: '#ffe6d9', text: '#fffaf7', panel: '#48252b', band: '#32191f', plate: '#75404a', bullet: '#e8bd91', frame: '#d8a7a0' },
    bg: { mode: 'gradient', c1: '#b56c79', c2: '#321b25', c3: '#78404f' }
},
'Arctic Blue': {
    colors: { title: '#dff8ff', text: '#ffffff', panel: '#102b3c', band: '#091d2b', plate: '#20516a', bullet: '#70d9ee', frame: '#a9e8f5' },
    bg: { mode: 'gradient', c1: '#378ba8', c2: '#081b2a', c3: '#1d526e' }
},
'Royal Plum': {
    colors: { title: '#f5dfff', text: '#ffffff', panel: '#301039', band: '#200927', plate: '#60236c', bullet: '#e6a5ff', frame: '#c89bd9' },
    bg: { mode: 'gradient', c1: '#783b89', c2: '#1d0928', c3: '#492052' }
},
'Copper Luxe': {
    colors: { title: '#ffe1c2', text: '#ffffff', panel: '#321c16', band: '#21110d', plate: '#65402d', bullet: '#e6a16b', frame: '#c98a65' },
    bg: { mode: 'gradient', c1: '#a75e38', c2: '#24120e', c3: '#63351f' }
},
'Sage and Cream': {
    colors: { title: '#f0f4dc', text: '#ffffff', panel: '#26382c', band: '#19271e', plate: '#455d49', bullet: '#c7d9a0', frame: '#a7bb9c' },
    bg: { mode: 'gradient', c1: '#71866a', c2: '#17251c', c3: '#3e5843' }
},
'Neon Cyan': {
    colors: { title: '#b7fff9', text: '#f2ffff', panel: '#092b31', band: '#051c21', plate: '#10505a', bullet: '#43f5df', frame: '#67dcd8' },
    bg: { mode: 'gradient', c1: '#087e83', c2: '#03161d', c3: '#06464d' }
},
'Mocha Cream': {
    colors: { title: '#f7e4c9', text: '#fffaf2', panel: '#35251d', band: '#241811', plate: '#624735', bullet: '#d9ad7c', frame: '#c7a68a' },
    bg: { mode: 'gradient', c1: '#8b6548', c2: '#21140f', c3: '#553a2b' }
},
'Midnight Violet': {
    colors: { title: '#e7dfff', text: '#ffffff', panel: '#17142f', band: '#0d0b20', plate: '#302a60', bullet: '#a99aff', frame: '#958ce0' },
    bg: { mode: 'gradient', c1: '#5146a5', c2: '#090817', c3: '#29234e' }
},
'Mint Obsidian': {
    colors: { title: '#c8ffe5', text: '#f4fff9', panel: '#102b24', band: '#091d18', plate: '#1c5040', bullet: '#6ce6b1', frame: '#8bd9b9' },
    bg: { mode: 'gradient', c1: '#247d60', c2: '#071713', c3: '#154b39' }
},
'Coral Sunset': {
    colors: { title: '#ffe2d5', text: '#ffffff', panel: '#401c25', band: '#2c111b', plate: '#793746', bullet: '#ffad92', frame: '#e49b8a' },
    bg: { mode: 'gradient', c1: '#d56758', c2: '#2c1421', c3: '#83374b' }
},
'Burgundy Velvet': {
    colors: { title: '#f9d7c7', text: '#fff9f5', panel: '#380d20', band: '#250715', plate: '#681c39', bullet: '#e7ad83', frame: '#c58b91' },
    bg: { mode: 'gradient', c1: '#8d2449', c2: '#200611', c3: '#53152e' }
},
'Periwinkle Night': {
    colors: { title: '#e3e7ff', text: '#ffffff', panel: '#1a2044', band: '#10152e', plate: '#343e78', bullet: '#a5b4fc', frame: '#a6b2e8' },
    bg: { mode: 'gradient', c1: '#5868bd', c2: '#0c1027', c3: '#303b79' }
},
'Olive and Gold': {
    colors: { title: '#f5edc4', text: '#ffffff', panel: '#292817', band: '#1b1a0e', plate: '#514b24', bullet: '#dfc66c', frame: '#c4b775' },
    bg: { mode: 'gradient', c1: '#77702d', c2: '#17170e', c3: '#45421e' }
},
'Champagne Noir': {
    colors: { title: '#f5dca6', text: '#fffdf7', panel: '#1c1a18', band: '#0d0c0b', plate: '#393127', bullet: '#e5c17b', frame: '#b9a57c' },
    bg: { mode: 'gradient', c1: '#62523b', c2: '#080808', c3: '#30271d' }
},
'Ice and Graphite': {
    colors: { title: '#e8f5ff', text: '#ffffff', panel: '#202b35', band: '#131b23', plate: '#3c4b59', bullet: '#83d4f4', frame: '#b9cedb' },
    bg: { mode: 'gradient', c1: '#526e83', c2: '#0b1118', c3: '#293d4e' }
},
'Peach Blossom': {
    colors: { title: '#fff0df', text: '#ffffff', panel: '#48282a', band: '#321a1c', plate: '#784344', bullet: '#ffc49c', frame: '#e6b0a0' },
    bg: { mode: 'gradient', c1: '#d78e7d', c2: '#3b2025', c3: '#985765' }
},
'Deep Turquoise': {
    colors: { title: '#c9fff3', text: '#ffffff', panel: '#073337', band: '#042225', plate: '#10595b', bullet: '#5de0ca', frame: '#83d9d0' },
    bg: { mode: 'gradient', c1: '#168a86', c2: '#03191e', c3: '#075052' }
},
'Ruby and Rose Gold': {
    colors: { title: '#ffe1d8', text: '#ffffff', panel: '#3d0b19', band: '#280611', plate: '#741b34', bullet: '#eab09b', frame: '#d99c9b' },
    bg: { mode: 'gradient', c1: '#ad2947', c2: '#25050f', c3: '#67172e' }
},
'Cosmic Indigo': {
    colors: { title: '#e2e4ff', text: '#ffffff', panel: '#151638', band: '#0b0c25', plate: '#292c68', bullet: '#9eabff', frame: '#9fa9e9' },
    bg: { mode: 'gradient', c1: '#4654b5', c2: '#08091e', c3: '#25295d' }
},
'Desert Sand': {
    colors: { title: '#fff0d4', text: '#ffffff', panel: '#3c2c20', band: '#291d14', plate: '#695039', bullet: '#edc27d', frame: '#d0ad83' },
    bg: { mode: 'gradient', c1: '#b48b59', c2: '#291c15', c3: '#795b3c' }
},
'Pine and Silver': {
    colors: { title: '#e3f3eb', text: '#ffffff', panel: '#172b25', band: '#0d1d18', plate: '#315348', bullet: '#a9d4c2', frame: '#a6c3b7' },
    bg: { mode: 'gradient', c1: '#416f5c', c2: '#0a1713', c3: '#24483b' }
},
'Electric Blue': {
    colors: { title: '#d8f0ff', text: '#ffffff', panel: '#071e43', band: '#04132e', plate: '#103b78', bullet: '#58aaff', frame: '#8bc7ff' },
    bg: { mode: 'gradient', c1: '#1267ce', c2: '#030d22', c3: '#103e83' }
},
'Black Cherry': {
    colors: { title: '#ffe2ee', text: '#ffffff', panel: '#260c20', band: '#190714', plate: '#512044', bullet: '#ef9ec7', frame: '#c994b7' },
    bg: { mode: 'gradient', c1: '#762b5b', c2: '#100611', c3: '#421633' }
},
'Soft Lilac': {
    colors: { title: '#f5eaff', text: '#ffffff', panel: '#30233e', band: '#21172d', plate: '#5b426f', bullet: '#d7b3ff', frame: '#c3a6db' },
    bg: { mode: 'gradient', c1: '#9a7bb7', c2: '#21162e', c3: '#614575' }
},
'Jade and Ivory': {
    colors: { title: '#e0f7d9', text: '#ffffff', panel: '#17382e', band: '#0c271f', plate: '#2e624d', bullet: '#b8db8a', frame: '#9dc9a3' },
    bg: { mode: 'gradient', c1: '#3e9470', c2: '#091b16', c3: '#205740' }
},
'Steel Blue': {
    colors: { title: '#e4f0fa', text: '#ffffff', panel: '#1c2d3b', band: '#101d29', plate: '#38566e', bullet: '#9cc9e8', frame: '#b5c9d8' },
    bg: { mode: 'gradient', c1: '#527d9d', c2: '#0b141e', c3: '#294a65' }
},
'Amber Night': {
    colors: { title: '#ffedbf', text: '#ffffff', panel: '#35200d', band: '#241506', plate: '#694019', bullet: '#ffc45c', frame: '#d5a967' },
    bg: { mode: 'gradient', c1: '#b87921', c2: '#1b1007', c3: '#684017' }
},
'Frosted Mint': {
    colors: { title: '#d8fff2', text: '#ffffff', panel: '#15332e', band: '#0b231f', plate: '#2a5a4f', bullet: '#83e8c6', frame: '#a8ddcd' },
    bg: { mode: 'gradient', c1: '#4c9e88', c2: '#0b1c19', c3: '#245c4d' }
},
'Magenta Royale': {
    colors: { title: '#ffe0fa', text: '#ffffff', panel: '#350d35', band: '#230823', plate: '#671b63', bullet: '#ff9fe8', frame: '#d99ad4' },
    bg: { mode: 'gradient', c1: '#b33b9b', c2: '#1d071e', c3: '#68265f' }
},
'Stormy Teal': {
    colors: { title: '#d5f5f2', text: '#ffffff', panel: '#172b30', band: '#0d1c21', plate: '#31545b', bullet: '#81d4cf', frame: '#a5cbc9' },
    bg: { mode: 'gradient', c1: '#477d82', c2: '#0a171d', c3: '#284d55' }
},
'Antique Gold': {
    colors: { title: '#f6e3a8', text: '#ffffff', panel: '#2c2516', band: '#1c170d', plate: '#514225', bullet: '#d9b65c', frame: '#bca66f' },
    bg: { mode: 'gradient', c1: '#8c7131', c2: '#171209', c3: '#4b3b1c' }
},
'Cloud Blue': {
    colors: { title: '#e5f4ff', text: '#ffffff', panel: '#192d43', band: '#101f31', plate: '#365776', bullet: '#9dd5ff', frame: '#b4d4e9' },
    bg: { mode: 'gradient', c1: '#6798bd', c2: '#101b2a', c3: '#355d7d' }
},
'Terracotta Luxe': {
    colors: { title: '#ffe4d1', text: '#ffffff', panel: '#3c201a', band: '#291510', plate: '#754336', bullet: '#f0b18a', frame: '#d1a08b' },
    bg: { mode: 'gradient', c1: '#b76b4d', c2: '#26120f', c3: '#75402d' }
},
    'Plum': { colors: { title: '#f3dcff', text: '#ffffff', panel: '#2b0b3a', band: '#1d0728', plate: '#57196f', bullet: '#d58cf0', frame: '' }, bg: { mode: 'gradient', c1: '#6d218a', c2: '#1f0730', c3: '#4a1563' } },
    'Slate grey': { colors: { title: '#ffffff', text: '#ffffff', panel: '#1f2630', band: '#151a22', plate: '#3a4656', bullet: '#9fc3d8', frame: '#aab4c2' }, bg: { mode: 'gradient', c1: '#4a586b', c2: '#161c25', c3: '#333e4e' } },
    'Sky day': { colors: { title: '#0d2f5e', text: '#10223c', panel: '#cfe3f7', band: '#b7d4f0', plate: '#c3ddf6', bullet: '#1f6fc2', frame: '' }, bg: { mode: 'gradient', c1: '#f4faff', c2: '#dcecfb', c3: '#eef7ff' } },
    'Mint day': { colors: { title: '#0c4a36', text: '#10291f', panel: '#cdeade', band: '#b4dccb', plate: '#c2e6d6', bullet: '#18865f', frame: '' }, bg: { mode: 'gradient', c1: '#f5fdf9', c2: '#dcf2e8', c3: '#effaf5' } },
    'Blush day': { colors: { title: '#6b1638', text: '#2e1420', panel: '#f4d4de', band: '#ecc0ce', plate: '#f2ccd8', bullet: '#b83262', frame: '' }, bg: { mode: 'gradient', c1: '#fff7f9', c2: '#fbe4ea', c3: '#fff2f5' } },
    'Clean white': { colors: { title: '#1c1c3c', text: '#16162a', panel: '#e6e8ef', band: '#d5d8e3', plate: '#dde0ea', bullet: '#4b2a86', frame: '' }, bg: { mode: 'gradient', c1: '#ffffff', c2: '#f3f4f8', c3: '#ffffff' } },
};
function defaultPhoto() { return { src: null, zoom: 1, x: 0, y: 0, bright: 100, contrast: 100, cutout: 0, shape: '' }; }
function defaultState() {
    const p = PALETTES['Original royal'];
    return {
        version: 1,
        content: JSON.parse(JSON.stringify(DEFAULT_CONTENT)),
        colors: { ...p.colors },
        background: { mode: 'original', c1: '#2b1a55', c2: '#0d0b38', c3: '#35196a', angle: 135, image: null, dim: 35 },
        layout: { preset: '1', uniform: false, gap: 4, header: 'standard', custom: originalRects() },
        frame: { shape: 'circle', size: 100, image: null },
        photos: ASSETS.slots.map(defaultPhoto),
    };
}
