// Texts that RikkiPatcher cannot reach, translated while the game runs: no save file and no other game file is changed.
// Loaded by index.html, between script.js and main().
(function () {
    // Must stay the same as enter_save_file_name in ui/text/in_game.json: this script does nothing when it is not in the data.
    var NAME_FIELD = 'Nom de la sauvegarde...';

    // Labels of the screens, by screen number. An array gives the text, its font and its size.
    var SCREENS = {
        6: { '借物表': ['Musiques', 'fr-dia', 20], '制作人员': ['Crédits', 'fr-dia', 20], '赞助名单': ['Soutiens', 'fr-dia', 20] },
        7: { '请输入存档名称...': NAME_FIELD },
        16: { '借物表': 'Musiques empruntées', '本游戏音乐素材来自以下艺术家或专辑': 'Les musiques du jeu viennent de ces artistes et de ces albums' },
        17: { '赞助名单': 'Soutiens' }
    };

    // Names of the scenes: a save takes the name of its scene when the player types none.
    // The list of saves leaves about 160 pixels before the picture, hence the short names.
    var SCENES = {
        '第一章': 'Chapitre 1', '第二章': 'Chapitre 2', '第三章': 'Chapitre 3', '第四章': 'Chapitre 4', '后日谈': 'Épilogue',
        '爱音线': 'Anon', '灯线': 'Tomori', '乐奈线': 'Raana', '素世线': 'Soyo', '海铃线': 'Umiri', '真希线': 'Maki', '祥子线': 'Sakiko',
        '余命零日': 'Jour 0', '结局': 'Dénouement', '落幕': 'Rideau', '曲终': 'Dernière note', '新的开始': 'Renouveau', '春日': 'Printemps',
        '日程选择': 'Programme', '章节开发测试选择': 'Essais', '黄昏': 'Crépuscule', '梦境': 'Rêve', '梦醒时分': 'Réveil', '归途': 'Retour',
        '便利店前': 'Supérette', '便利店内': 'Supérette', '便利店': 'Supérette',
        '分岔路口-黄昏': 'Bifurcation', '分岔路口-傍晚': 'Bifurcation', '近路-黄昏': 'Raccourci', '近路-傍晚': 'Raccourci',
        '商业街-黄昏': 'Rue marchande', '商业街-傍晚': 'Rue marchande', '商业街': 'Rue marchande',
        '街道': 'Rue', '繁忙街道': 'Rue animée', '清晨街道': 'Petit matin', '郊区街道': 'Banlieue', '市区街道': 'Centre-ville',
        '家中': 'Maison', '卧室': 'Chambre', '客厅': 'Salon', '玄关': 'Entrée', '书房': 'Bureau', '厨房': 'Cuisine', '洗手间': 'Salle de bains',
        '鼓房': 'Batterie', '录音室': 'Studio', '音乐教室': 'Salle de cours', '爱音家': 'Chez Anon', '直播间': 'Stream',
        'RiNG-咖啡厅': 'Café du RiNG', 'RiNG-店外': 'Devant le RiNG', 'KTV': 'Karaoké', '居酒屋': 'Bistrot', '超市': 'Supermarché', '小吃摊': 'Buvette',
        '电车': 'Train', '停车场': 'Parking', '动物园': 'Zoo', '室外': 'Dehors', '防浪堤': 'Digue', '海边': 'Bord de mer',
        '千登世步道桥': 'Passerelle', '面影桥': 'Pont Omokage'
    };

    function translate(node, words) {
        Object.keys(node).forEach(function (key) {
            var value = node[key];
            if (value && typeof value === 'object') translate(value, words);
            else if ((key === 'text' || key === 'label') && words.hasOwnProperty(value)) {
                var word = [].concat(words[value]);
                node[key] = word[0];
                if (word.length > 1) { node.font = word[1]; node.fontSize = word[2]; }
            }
        });
    }

    function translateScreens(text) {
        var data = JSON.parse(text);
        Object.keys(SCREENS).forEach(function (id) { translate(data['asset/json/ui/data/ui' + id + '.json'], SCREENS[id]); });
        return JSON.stringify(data);
    }

    var french = false;

    var unzip = ZipManager.zipDeCompress;
    ZipManager.zipDeCompress = function (buffer, onFinish) {
        var args = Array.prototype.slice.call(arguments);
        args[1] = function (text) {
            // Save files go through the same function: only the data of the game (asset/json/startup.json) is touched,
            // and only when it holds the French texts, since another language can be applied over this patch.
            if (text && text.indexOf('"asset/json/scene/sceneList.json"') !== -1 && text.indexOf(NAME_FIELD) !== -1) {
                french = true;
                // On an unexpected version of the game, its own texts are kept.
                try { text = translateScreens(text); } catch (e) { console.error(e); }
            }
            return onFinish.call(this, text);
        };
        return unzip.apply(this, args);
    };

    var saveInfo = GUI_SaveFileManager.getCustomSaveIndexInfo;
    GUI_SaveFileManager.getCustomSaveIndexInfo = function () {
        // The game only knows the Chinese prompt: without this, an untouched field would become the name of the save.
        if (Game.player.variable.getString(1) === NAME_FIELD) Game.player.variable.setString(1, '');
        return saveInfo.apply(this, arguments);
    };

    var refreshSaves = GUI_SaveFileManager.refreshSaveFileItem;
    GUI_SaveFileManager.refreshSaveFileItem = function (list) {
        refreshSaves.apply(this, arguments);
        for (var i = 0; french && list && i < list.length; i++) {
            var row = list.getItemUI(i), name = row && row.sceneName;
            if (name && SCENES.hasOwnProperty(name.text)) name.text = SCENES[name.text];
        }
    };
})();
