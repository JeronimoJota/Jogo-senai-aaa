// ============================================
// SYSTEMS.JS - Lógica das máquinas e sustentabilidade
// ============================================

/**
 * ResourceManager - Gerencia todos os recursos do jogo
 */
class ResourceManager {
    constructor() {
        this.resources = {
            madeira: 0,
            minerio: 0,
            barraFerro: 0,
            placaMetal: 0,
            fioCobre: 0,
            circuito: 0
        };
        
        // Receitas de transformação
        this.recipes = {
            barraFerro: { input: { minerio: 5 }, output: { barraFerro: 1 } },
            placaMetal: { input: { barraFerro: 1 }, output: { placaMetal: 1 } },
            fioCobre: { input: { minerio: 3 }, output: { fioCobre: 2 } },
            circuito: { input: { placaMetal: 1, fioCobre: 2 }, output: { circuito: 1 } }
        };
    }

    add(resource, amount) {
        if (this.resources.hasOwnProperty(resource)) {
            this.resources[resource] += amount;
            return true;
        }
        return false;
    }

    remove(resource, amount) {
        if (this.resources.hasOwnProperty(resource) && this.resources[resource] >= amount) {
            this.resources[resource] -= amount;
            return true;
        }
        return false;
    }

    get(resource) {
        return this.resources[resource] || 0;
    }

    getAll() {
        return { ...this.resources };
    }

    hasResources(recipeName) {
        const recipe = this.recipes[recipeName];
        if (!recipe) return false;

        for (const [resource, amount] of Object.entries(recipe.input)) {
            if (this.get(resource) < amount) {
                return false;
            }
        }
        return true;
    }

    craft(recipeName) {
        if (!this.hasResources(recipeName)) return false;

        const recipe = this.recipes[recipeName];
        
        // Remove inputs
        for (const [resource, amount] of Object.entries(recipe.input)) {
            this.remove(resource, amount);
        }

        // Add outputs
        for (const [resource, amount] of Object.entries(recipe.output)) {
            this.add(resource, amount);
        }

        return true;
    }
}

/**
 * SustainabilityManager - Gerencia o paradoxo ecológico
 */
class SustainabilityManager {
    constructor() {
        this.sustainability = 100; // 0 a 100%
        this.energy = 0;
        this.maxEnergy = 20;
        this.pollutionRate = 0;
        this.cleanEnergyRate = 0;
        
        // Máquinas ativas
        this.activeMachines = {
            biomassGenerators: 0,
            solarPanels: 0
        };
    }

    addBiomassGenerator() {
        this.activeMachines.biomassGenerators++;
        this.pollutionRate += 0.5; // Reduz 0.5%/s por gerador
        this.cleanEnergyRate += 10; // +10 energia/s
    }

    addSolarPanel() {
        this.activeMachines.solarPanels++;
        this.cleanEnergyRate += 5; // +5 energia limpa/s
        // Sem custo de sustentabilidade
    }

    update(deltaTime) {
        const seconds = deltaTime / 1000;
        
        // Aplicar poluição dos geradores de biomassa
        if (this.activeMachines.biomassGenerators > 0) {
            this.sustainability -= this.pollutionRate * seconds;
            this.sustainability = Math.max(0, this.sustainability);
        }

        // Regeneração natural se não houver poluição
        if (this.activeMachines.biomassGenerators === 0 && this.sustainability < 100) {
            this.sustainability += 0.1 * seconds;
            this.sustainability = Math.min(100, this.sustainability);
        }

        // Atualizar energia
        this.energy = this.cleanEnergyRate;
        
        // Verificar colapso ecológico
        if (this.sustainability <= 0) {
            return 'COLAPSO_ECOLOGICO';
        }

        return null;
    }

    getSustainability() {
        return Math.max(0, Math.min(100, this.sustainability));
    }

    getEnergyColor() {
        const sustainability = this.getSustainability();
        if (sustainability > 60) return '#4CAF50'; // Verde
        if (sustainability > 30) return '#FF9800'; // Laranja
        return '#F44336'; // Vermelho
    }
}

/**
 * Machine classes - Diferentes tipos de máquinas
 */
class Machine {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.active = false;
        this.progress = 0;
        this.maxProgress = 100;
    }

    update(deltaTime) {
        if (this.active) {
            this.progress += (deltaTime / 1000) * 10; // 10% por segundo
            if (this.progress >= this.maxProgress) {
                this.progress = 0;
                return this.process();
            }
        }
        return null;
    }

    process() {
        // Override nas subclasses
        return null;
    }
}

class Furnace extends Machine {
    constructor(x, y) {
        super(x, y, 'fornalha');
        this.inputResource = 'minerio';
        this.outputResource = 'barraFerro';
        this.inputAmount = 5;
        this.outputAmount = 1;
    }

    process(resourceManager) {
        if (resourceManager.get(this.inputResource) >= this.inputAmount) {
            resourceManager.remove(this.inputResource, this.inputAmount);
            resourceManager.add(this.outputResource, this.outputAmount);
            return { success: true, message: 'Barra de ferro criada!' };
        }
        return { success: false, message: 'Minério insuficiente' };
    }
}

class Press extends Machine {
    constructor(x, y) {
        super(x, y, 'martelo');
        this.inputResource = 'barraFerro';
        this.outputResource = 'placaMetal';
        this.inputAmount = 1;
        this.outputAmount = 1;
    }

    process(resourceManager) {
        if (resourceManager.get(this.inputResource) >= this.inputAmount) {
            resourceManager.remove(this.inputResource, this.inputAmount);
            resourceManager.add(this.outputResource, this.outputAmount);
            return { success: true, message: 'Placa de metal criada!' };
        }
        return { success: false, message: 'Barra de ferro insuficiente' };
    }
}

class BiomassGenerator extends Machine {
    constructor(x, y, sustainabilityManager) {
        super(x, y, 'gerador_biomassa');
        this.sustainabilityManager = sustainabilityManager;
        this.fuelResource = 'madeira';
        this.fuelAmount = 1;
    }

    process(resourceManager) {
        if (resourceManager.get(this.fuelResource) >= this.fuelAmount) {
            resourceManager.remove(this.fuelResource, this.fuelAmount);
            this.sustainabilityManager.addBiomassGenerator();
            return { success: true, message: 'Energia gerada (-0.5% sustentabilidade)' };
        }
        return { success: false, message: 'Madeira insuficiente' };
    }
}

class SolarPanel extends Machine {
    constructor(x, y, sustainabilityManager) {
        super(x, y, 'painel_solar');
        this.sustainabilityManager = sustainabilityManager;
        this.requiresCircuit = true;
    }

    activate(resourceManager) {
        if (this.requiresCircuit && resourceManager.get('circuito') >= 1) {
            resourceManager.remove('circuito', 1);
            this.sustainabilityManager.addSolarPanel();
            this.active = true;
            return { success: true, message: 'Painel solar ativado!' };
        }
        return { success: false, message: 'Circuito necessário' };
    }
}

// Exportar classes para uso no game.js
window.ResourceManager = ResourceManager;
window.SustainabilityManager = SustainabilityManager;
window.Machine = Machine;
window.Furnace = Furnace;
window.Press = Press;
window.BiomassGenerator = BiomassGenerator;
window.SolarPanel = SolarPanel;
