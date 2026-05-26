// ============================================
// GAME.JS - Configuração do Phaser e Cenas
// ============================================

/**
 * AILA_Terminal - Interface dinâmica da IA
 */
class AILA_Terminal {
    constructor(scene) {
        this.scene = scene;
        this.container = scene.add.container(10, 10);
        this.container.setDepth(1000);
        
        // Fundo do terminal
        this.background = scene.add.rectangle(0, 0, 600, 80, 0x1a1a2e, 0.9);
        this.background.setStrokeStyle(2, 0x00ff88);
        this.container.add(this.background);
        
        // Título
        this.title = scene.add.text(-290, -30, 'A.I.L.A. - Sistema de Gestão', {
            fontFamily: 'Courier New',
            fontSize: '16px',
            color: '#00ff88'
        });
        this.container.add(this.title);
        
        // Missão atual
        this.missionText = scene.add.text(-290, -5, 'Missão 1: Colete 10 Madeiras para o Gerador', {
            fontFamily: 'Courier New',
            fontSize: '14px',
            color: '#ffffff'
        });
        this.container.add(this.missionText);
        
        // Status da sustentabilidade
        this.sustainabilityText = scene.add.text(200, -5, 'Sustentabilidade: 100%', {
            fontFamily: 'Courier New',
            fontSize: '14px',
            color: '#4CAF50'
        });
        this.container.add(this.sustainabilityText);
        
        // Animação de entrada
        this.container.setPosition(-600, 10);
        scene.tweens.add({
            targets: this.container,
            x: 10,
            duration: 500,
            ease: 'Power2'
        });
        
        this.currentMission = 1;
        this.missions = {
            1: { text: 'Missão 1: Colete 10 Madeiras para o Gerador', requirement: () => scene.resourceManager.get('madeira') >= 10 },
            2: { text: 'Missão 2: Fabrique 5 Barras de Ferro', requirement: () => scene.resourceManager.get('barraFerro') >= 5 },
            3: { text: 'Missão 3: Construa um Painel Solar', requirement: () => scene.sustainabilityManager.activeMachines.solarPanels >= 1 }
        };
    }

    update() {
        // Atualizar sustentabilidade
        const sustainability = this.scene.sustainabilityManager.getSustainability();
        this.sustainabilityText.setText(`Sustentabilidade: ${sustainability.toFixed(1)}%`);
        this.sustainabilityText.setColor(this.scene.sustainabilityManager.getEnergyColor());
        
        // Verificar progresso da missão
        if (this.missions[this.currentMission] && this.missions[this.currentMission].requirement()) {
            this.currentMission++;
            if (this.missions[this.currentMission]) {
                this.updateMissionText(this.missions[this.currentMission].text);
            } else {
                this.updateMissionText('Parabéns! Todas as missões completadas!');
            }
        }
    }

    updateMissionText(text) {
        this.missionText.setText(text);
        
        // Efeito de atualização
        this.scene.tweens.add({
            targets: this.missionText,
            alpha: 0,
            duration: 100,
            yoyo: true,
            repeat: 1
        });
    }
}

/**
 * FloatingHealthBar - Barra de vida flutuante para recursos
 */
class FloatingHealthBar {
    constructor(scene, x, y, maxHP) {
        this.scene = scene;
        this.maxHP = maxHP;
        this.currentHP = maxHP;
        
        this.container = scene.add.container(x, y);
        this.container.setDepth(100);
        
        // Fundo da barra
        this.bg = scene.add.rectangle(0, 0, 50, 8, 0x333333);
        this.container.add(this.bg);
        
        // Barra de vida
        this.bar = scene.add.rectangle(-23, 0, 46, 4, 0x4CAF50);
        this.container.add(this.bar);
        
        this.container.setVisible(false);
    }

    show() {
        this.container.setVisible(true);
    }

    hide() {
        this.container.setVisible(false);
    }

    update(hp) {
        this.currentHP = hp;
        const percentage = hp / this.maxHP;
        const width = 46 * percentage;
        
        this.bar.setSize(width, 4);
        this.bar.setX(-23 + width / 2);
        
        // Mudar cor baseado no HP
        if (percentage > 0.6) {
            this.bar.setFillStyle(0x4CAF50); // Verde
        } else if (percentage > 0.3) {
            this.bar.setFillStyle(0xFF9800); // Laranja
        } else {
            this.bar.setFillStyle(0xF44336); // Vermelho
        }
    }

    destroy() {
        this.container.destroy();
    }
}

/**
 * PreloadScene - Carregamento de assets
 */
class PreloadScene extends Phaser.Scene {
    constructor() {
        super('PreloadScene');
    }

    preload() {
        // Criar gráficos placeholder para os sprites
        const graphics = this.make.graphics();
        
        // UNIT-0 (Jogador) - Azul
        graphics.fillStyle(0x2196F3);
        graphics.fillRect(0, 0, 32, 32);
        graphics.generateTexture('player', 32, 32);
        graphics.clear();
        
        // Árvore - Verde
        graphics.fillStyle(0x4CAF50);
        graphics.fillRect(0, 0, 32, 32);
        graphics.generateTexture('tree', 32, 32);
        graphics.clear();
        
        // Pedra - Cinza
        graphics.fillStyle(0x9E9E9E);
        graphics.fillRect(0, 0, 32, 32);
        graphics.generateTexture('rock', 32, 32);
        graphics.clear();
        
        // Chão - Grid
        graphics.fillStyle(0x2a2a3e);
        graphics.fillRect(0, 0, 32, 32);
        graphics.lineStyle(1, 0x3a3a4e);
        graphics.strokeRect(0, 0, 32, 32);
        graphics.generateTexture('ground', 32, 32);
        graphics.clear();
        
        // Fornalha - Laranja
        graphics.fillStyle(0xFF5722);
        graphics.fillRect(0, 0, 32, 32);
        graphics.generateTexture('furnace', 32, 32);
        graphics.clear();
        
        // Martelo/Prensa - Amarelo
        graphics.fillStyle(0xFFC107);
        graphics.fillRect(0, 0, 32, 32);
        graphics.generateTexture('press', 32, 32);
        graphics.clear();
        
        // Gerador de Biomassa - Marrom
        graphics.fillStyle(0x795548);
        graphics.fillRect(0, 0, 32, 32);
        graphics.generateTexture('biomass_generator', 32, 32);
        graphics.clear();
        
        // Painel Solar - Azul claro
        graphics.fillStyle(0x03A9F4);
        graphics.fillRect(0, 0, 32, 32);
        graphics.generateTexture('solar_panel', 32, 32);
        graphics.clear();
    }

    create() {
        this.scene.start('MainGame');
    }
}

/**
 * MainGame - Cena principal do jogo
 */
class MainGame extends Phaser.Scene {
    constructor() {
        super('MainGame');
    }

    init() {
        // Inicializar sistemas
        this.resourceManager = new ResourceManager();
        this.sustainabilityManager = new SustainabilityManager();
        
        // Estado do jogador
        this.playerSpeed = 200;
        this.miningDamage = 1;
        this.interactionRange = 64;
        
        // Recursos extraíveis
        this.harvestables = [];
        
        // Máquinas colocadas
        this.machines = [];
        
        // Teclas de input
        this.keys = {};
    }

    create() {
        // Configurar câmera
        this.cameras.main.setZoom(0.85);
        this.cameras.main.roundPixels = true;
        
        // Criar grid de chão (corrigido para 33x33 para evitar sub-pixel bleeding)
        this.createGroundGrid();
        
        // Criar jogador (UNIT-0)
        this.player = this.physics.add.sprite(640, 360, 'player');
        this.player.setCollideWorldBounds(true);
        this.physics.world.checkCollision.down = true;
        this.physics.world.checkCollision.up = true;
        this.physics.world.checkCollision.left = true;
        this.physics.world.checkCollision.right = true;
        
        // Criar recursos extraíveis
        this.createHarvestables();
        
        // Setup de inputs
        this.setupInputs();
        
        // Criar interface A.I.L.A.
        this.ailaTerminal = new AILA_Terminal(this);
        
        // Texto de recursos (canto inferior esquerdo)
        this.createResourceUI();
        
        // Instruções
        this.instructions = this.add.text(10, 680, 'WASD: Mover | ESPAÇO: Minerar | R: Rotacionar construção | H: Cancelar', {
            fontFamily: 'Courier New',
            fontSize: '12px',
            color: '#aaaaaa'
        });
        this.instructions.setDepth(1000);
    }

    createGroundGrid() {
        const tileSize = 33; // 33x33 para evitar sub-pixel bleeding
        const cols = Math.ceil(1280 / 32) + 2;
        const rows = Math.ceil(720 / 32) + 2;
        
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const tile = this.add.image(x * tileSize, y * tileSize, 'ground');
                tile.setDisplaySize(tileSize, tileSize);
                tile.setOrigin(0);
            }
        }
    }

    createHarvestables() {
        // Criar árvores
        for (let i = 0; i < 5; i++) {
            const x = Phaser.Math.Between(100, 1180);
            const y = Phaser.Math.Between(100, 620);
            const tree = this.physics.add.sprite(x, y, 'tree');
            tree.hp = 10;
            tree.maxHP = 10;
            tree.resourceType = 'madeira';
            tree.resourceAmount = 2;
            
            tree.healthBar = new FloatingHealthBar(this, x, y - 20, tree.hp);
            this.harvestables.push(tree);
        }
        
        // Criar pedras
        for (let i = 0; i < 5; i++) {
            const x = Phaser.Math.Between(100, 1180);
            const y = Phaser.Math.Between(100, 620);
            const rock = this.physics.add.sprite(x, y, 'rock');
            rock.hp = 15;
            rock.maxHP = 15;
            rock.resourceType = 'minerio';
            rock.resourceAmount = 3;
            
            rock.healthBar = new FloatingHealthBar(this, x, y - 20, rock.hp);
            this.harvestables.push(rock);
        }
    }

    setupInputs() {
        this.keys = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            space: Phaser.Input.Keyboard.KeyCodes.SPACE
        });
        
        // Prevenir scroll com espaço
        this.input.keyboard.disableGlobalCapture();
    }

    createResourceUI() {
        this.resourceUI = this.add.text(10, 620, '', {
            fontFamily: 'Courier New',
            fontSize: '14px',
            color: '#ffffff',
            backgroundColor: '#1a1a2e',
            padding: { x: 10, y: 5 }
        });
        this.resourceUI.setDepth(1000);
    }

    updateResourceUI() {
        const resources = this.resourceManager.getAll();
        let text = 'Recursos:\n';
        for (const [name, amount] of Object.entries(resources)) {
            if (amount > 0) {
                text += `${this.formatResourceName(name)}: ${amount} | `;
            }
        }
        this.resourceUI.setText(text.trim());
    }

    formatResourceName(name) {
        const names = {
            madeira: 'Madeira',
            minerio: 'Minério',
            barraFerro: 'Barra Ferro',
            placaMetal: 'Placa Metal',
            fioCobre: 'Fio Cobre',
            circuito: 'Circuito'
        };
        return names[name] || name;
    }

    handleMovement() {
        const speed = this.playerSpeed;
        this.player.setVelocity(0);
        
        if (this.keys.up.isDown) {
            this.player.setVelocityY(-speed);
        }
        if (this.keys.down.isDown) {
            this.player.setVelocityY(speed);
        }
        if (this.keys.left.isDown) {
            this.player.setVelocityX(-speed);
        }
        if (this.keys.right.isDown) {
            this.player.setVelocityX(speed);
        }
    }

    handleInteraction() {
        if (Phaser.Input.Keyboard.JustDown(this.keys.space)) {
            this.tryMine();
        }
    }

    tryMine() {
        let closest = null;
        let minDistance = this.interactionRange;
        
        for (const harvestable of this.harvestables) {
            const distance = Phaser.Math.Distance.Between(
                this.player.x,
                this.player.y,
                harvestable.x,
                harvestable.y
            );
            
            if (distance < minDistance) {
                minDistance = distance;
                closest = harvestable;
            }
        }
        
        if (closest) {
            this.mineResource(closest);
        }
    }

    mineResource(harvestable) {
        harvestable.hp -= this.miningDamage;
        harvestable.healthBar.show();
        harvestable.healthBar.update(harvestable.hp);
        
        // Efeito visual de dano
        this.tweens.add({
            targets: harvestable,
            tint: 0xff0000,
            duration: 50,
            yoyo: true,
            repeat: 1
        });
        
        if (harvestable.hp <= 0) {
            this.destroyHarvestable(harvestable);
        }
    }

    destroyHarvestable(harvestable) {
        // Adicionar recursos
        this.resourceManager.add(harvestable.resourceType, harvestable.resourceAmount);
        this.updateResourceUI();
        
        // Remover health bar
        harvestable.healthBar.destroy();
        
        // Remover do array
        const index = this.harvestables.indexOf(harvestable);
        if (index > -1) {
            this.harvestables.splice(index, 1);
        }
        
        // Destruir sprite
        harvestable.destroy();
        
        // Spawnar novo recurso após algum tempo
        this.time.delayedCall(5000, () => {
            this.respawnHarvestable(harvestable.resourceType);
        });
    }

    respawnHarvestable(type) {
        const x = Phaser.Math.Between(100, 1180);
        const y = Phaser.Math.Between(100, 620);
        const texture = type === 'madeira' ? 'tree' : 'rock';
        
        const newHarvestable = this.physics.add.sprite(x, y, texture);
        newHarvestable.hp = type === 'madeira' ? 10 : 15;
        newHarvestable.maxHP = newHarvestable.hp;
        newHarvestable.resourceType = type;
        newHarvestable.resourceAmount = type === 'madeira' ? 2 : 3;
        
        newHarvestable.healthBar = new FloatingHealthBar(this, x, y - 20, newHarvestable.hp);
        this.harvestables.push(newHarvestable);
    }

    updateSustainability(deltaTime) {
        const status = this.sustainabilityManager.update(deltaTime);
        
        if (status === 'COLAPSO_ECOLOGICO') {
            // Game over ou efeito visual de colapso
            this.cameras.main.flash(1000, 255, 0, 0);
        }
    }

    update(time, deltaTime) {
        // Movimento do jogador
        this.handleMovement();
        
        // Interação
        this.handleInteraction();
        
        // Atualizar sustentabilidade
        this.updateSustainability(deltaTime);
        
        // Atualizar interface
        this.ailaTerminal.update();
        
        // Câmera segue o jogador
        this.cameras.main.centerOn(this.player.x, this.player.y);
    }
}

// Configuração do Phaser
const config = {
    type: Phaser.AUTO,
    width: 1280,
    height: 720,
    parent: 'game-container',
    roundPixels: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [PreloadScene, MainGame],
    backgroundColor: '#1a1a2e'
};

// Iniciar jogo quando a página carregar
window.addEventListener('load', () => {
    const game = new Phaser.Game(config);
});
