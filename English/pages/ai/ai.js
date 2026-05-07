Page({
  data: {
    inputValue: '',
    messages: [],
    pageLoaded: false
  },

  onLoad() {
    this.setData({ pageLoaded: true });
  },

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  sendQuestion(e) {
    const question = e.currentTarget.dataset.question;
    this.addMessage('user', question);
    this.setData({ inputValue: '' });
    setTimeout(() => {
      this.addMessage('ai', '这是一个很好的英语问题！后续接入AI后，我会为你详细解答。');
    }, 500);
  },

  sendMessage() {
    if (!this.data.inputValue.trim()) return;
    this.addMessage('user', this.data.inputValue);
    this.setData({ inputValue: '' });
    setTimeout(() => {
      this.addMessage('ai', '收到你的问题！后续接入智谱GLM-4-Flash AI后，我会为你详细解答。');
    }, 500);
  },

  addMessage(role, content) {
    const messages = this.data.messages;
    messages.push({ role, content });
    this.setData({ messages });
  }
});
