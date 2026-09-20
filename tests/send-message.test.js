const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

test('Enter and quick buttons cannot send another message while a reply is pending', async () => {
    const input = { value: 'Deszcz, 10°C', focus() {} };
    const sendBtn = { disabled: false };
    const pendingTimers = [];
    const messages = [];
    const stored = [];
    const context = vm.createContext({
        document: {
            addEventListener() {},
            getElementById(id) {
                return { chatInput: input, sendBtn }[id];
            }
        },
        setTimeout(callback) { pendingTimers.push(callback); }
    });

    const script = fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8');
    vm.runInContext(script, context);
    context.hideQuickButtons = () => {};
    context.showTypingIndicator = () => {};
    context.removeTypingIndicator = () => {};
    context.addMessageToDOM = (text, sender) => messages.push([text, sender]);
    context.saveMessageToStorage = (text, sender) => stored.push([text, sender]);
    context.updateMessageCounter = () => {};
    context.generateBotResponse = async () => 'Weź parasol';

    context.sendMessage();
    input.value = 'Druga wiadomość';
    context.sendMessage();
    context.quickSend('Słońce, 25°C');

    assert.equal(input.value, 'Druga wiadomość');
    assert.equal(pendingTimers.length, 1);
    assert.deepEqual(messages, [['Deszcz, 10°C', 'user']]);
    assert.equal(sendBtn.disabled, true);

    await pendingTimers.shift()();
    assert.deepEqual(messages, [
        ['Deszcz, 10°C', 'user'],
        ['Weź parasol', 'bot']
    ]);
    assert.deepEqual(stored, messages);
    assert.equal(sendBtn.disabled, false);

    context.sendMessage();
    assert.equal(pendingTimers.length, 1);
    assert.deepEqual(messages[2], ['Druga wiadomość', 'user']);
});
