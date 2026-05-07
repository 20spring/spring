// 初始化数据库（使用全局云开发配置）
const db = wx.cloud.database();
const questionCollection = db.collection('qd_english_question_bank');
const recordCollection = db.collection('user_records');

// 模拟题库数据，用于在没有云环境时测试
// const mockQuestions = [
//   {
//     id: 1,
//     title: "Which of the following is a fruit?",
//     options: ["Apple", "Carrot", "Potato", "Broccoli"],
//     answer: "1",
//     analysis: "Apple is a fruit, while carrot, potato, and broccoli are vegetables.",
//     difficulty: "easy",
//     category: "vocabulary"
//   },
//   {
//     id: 2,
//     title: "I ____ to school every day.",
//     options: ["go", "goes", "going", "went"],
//     answer: "1",
//     analysis: "Use present simple tense for habitual actions. The subject 'I' takes the base form of the verb.",
//     difficulty: "easy",
//     category: "grammar"
//   },
//   {
//     id: 3,
//     title: "What is the capital of France?",
//     options: ["London", "Berlin", "Paris", "Rome"],
//     answer: "3",
//     analysis: "Paris is the capital city of France.",
//     difficulty: "easy",
//     category: "geography"
//   }
// ];

Page({
  data: {
    // 题目相关
    questions: [], // 完整题库数组
    practiceGroups: [], // 分组列表
    selectedGroup: 0, // 当前选中的组
    groupSize: 30, // 每组题目数量
    groupQuestions: [], // 当前组的题目
    currentIndex: 0, // 当前题目索引
    totalQuestions: 0, // 当前组总题目数
    // 缓存已加载的组题目
    groupCache: {}, // 缓存对象，key为组索引
    // 初始化完整的题目结构，避免初始渲染错误
    currentQuestion: {
      title: '正在加载题目...',
      options: ['选项A', '选项B', '选项C', '选项D'],
      answer: '1',
      analysis: '正在加载解析...'
    },
    selectedOption: null, // 选中的选项索引
    isAnswered: false, // 是否已答题
    hasSubmitted: false, // 是否已提交答案
    correctOptionIndex: 0, // 正确选项索引
    
    // 解析相关
    isAnalysisExpanded: true, // 解析是否展开
    
    // 答题数据
    totalAnswered: 0, // 本次答题总数
    correctCount: 0, // 本次答对题数
    wrongCount: 0, // 本次答错题数
    currentCorrectRate: 0, // 本次正确率
    wrongQuestions: [], // 本次错题列表
    
    // UI状态
    showDataPanel: false, // 是否显示数据面板
    showModal: false, // 是否显示弹窗
    modalTitle: '', // 弹窗标题
    modalMessage: '', // 弹窗内容
    modalButtons: [], // 弹窗按钮
    isLoading: true, // 是否加载中
    showGroupSelector: false, // 是否显示组选择器
    
    // 【V2.0拓展位】预留字段，用于后续功能扩展
    // difficultyLevel: '', // 难度分级
    // questionCategory: '', // 题型分类
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 页面加载时不立即检查登录状态，避免阻塞页面渲染
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    // 页面显示后异步检查登录状态，避免阻塞页面渲染
    setTimeout(() => {
      const isLogin = wx.getStorageSync('isLogin');
      if (!isLogin) {
        // 未登录，跳转到登录页面
        wx.redirectTo({
          url: '/pages/denglu/denglu'
        });
        return;
      }
      
      // 如果已登录且没有题目数据，再加载题目
      if (!this.data.questions.length) {
        this.loadQuestions();
      }
    }, 100);
  },



  /**
   * 加载题库数据 - 按照顺序分组，一组30道题
   */
  loadQuestions: function () {
    this.setData({ isLoading: true });
    
    // 固定总题目数和分组逻辑
    const totalCount = 400; // 总题目数
    const groupSize = 30; // 每组30题
    const totalGroups = Math.ceil(totalCount / groupSize); // 总组数
    
    // 生成分组列表
    const practiceGroups = [];
    
    for (let i = 0; i < totalGroups; i++) {
      practiceGroups.push({
        id: i,
        name: `第${i + 1}组`,
        questionCount: groupSize
      });
    }
    
    // 初始化页面数据，避免多次setData
    const initData = {
      practiceGroups: practiceGroups,
      groupSize: groupSize,
      totalQuestions: groupSize // 固定显示30题
    };
    
    this.setData(initData);
    
    // 加载当前组的题目（使用分页查询处理20条限制）
    this.loadGroupQuestions(0, groupSize)
      .then(groupQuestions => {
        // 不随机打乱，按顺序显示题目
        
        this.setData({
          groupQuestions: groupQuestions,
          currentQuestion: groupQuestions.length > 0 ? groupQuestions[0] : this.data.currentQuestion,
          correctOptionIndex: groupQuestions.length > 0 ? parseInt(groupQuestions[0].answer) - 1 : 0,
          isLoading: false
        });
      })
      .catch(err => {
        this.setData({
          isLoading: false
        });
        this.showModal({
          title: '错误',
          message: '题库加载失败，请检查网络后重试',
          buttons: [{ text: '确定', primary: true }]
        });
      });
  },
  
  /**
   * 加载指定组的题目 - 处理微信云开发20条限制
   */
  loadGroupQuestions: function (groupIndex, groupSize) {
    // 检查缓存
    if (this.data.groupCache[groupIndex]) {
      return Promise.resolve(this.data.groupCache[groupIndex]);
    }
    
    const skip = groupIndex * groupSize;
    const limit = groupSize;
    
    // 构建基本查询
    const baseQuery = questionCollection.orderBy('_id', 'asc');
    
    // 处理微信云开发的20条限制
    if (limit <= 20) {
      return baseQuery
        .skip(skip)
        .limit(limit)
        .get()
        .then(res => {
          const data = res.data || [];
          // 缓存结果
          this.setData({
            [`groupCache[${groupIndex}]`]: data
          });
          return data;
        })
        .catch(err => {
          return [];
        });
    } else {
      // 分两次查询：第一次20条，第二次10条
      const batch1 = baseQuery
        .skip(skip)
        .limit(20)
        .get();
      
      const batch2 = baseQuery
        .skip(skip + 20)
        .limit(limit - 20)
        .get();
      
      return Promise.all([batch1, batch2])
        .then(([res1, res2]) => {
          const data1 = res1.data || [];
          const data2 = res2.data || [];
          const allData = [...data1, ...data2];
          // 缓存结果
          this.setData({
            [`groupCache[${groupIndex}]`]: allData
          });
          return allData;
        })
        .catch(err => {
          return [];
        });
    }
  },
  


  /**
   * 随机打乱数组
   */
  shuffleArray: function (array) {
    // 安全检查：确保array是数组
    if (!Array.isArray(array)) {
      console.error('shuffleArray: 输入不是数组', array);
      return [];
    }
    
    // 创建数组副本
    const newArray = [...array];
    
    // 打乱数组
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  },

  /**
   * 选择选项
   */
  selectOption: function (e) {
    if (this.data.isAnswered) return;
    
    const index = e.currentTarget.dataset.index;
    this.setData({
      selectedOption: index
    });
  },

  /**
   * 提交答案
   */
  submitAnswer: function () {
    const { selectedOption, correctOptionIndex, currentQuestion, totalAnswered, correctCount, wrongCount, wrongQuestions, selectedGroup, groupSize } = this.data;
    const fixedGroupSize = 30;
    
    if (selectedOption === null) {
      this.showModal({
        title: '提示',
        message: '请先选择一个选项哦～',
        buttons: [{ text: '确定', primary: true }]
      });
      return;
    }
    
    const isCorrect = selectedOption === correctOptionIndex;
    const answers = ['A', 'B', 'C', 'D'];
    
    // 准备更新的数据
    const updateData = {
      isAnswered: true,
      hasSubmitted: true,
      totalAnswered: totalAnswered + 1,
      correctCount: isCorrect ? correctCount + 1 : correctCount,
      wrongCount: isCorrect ? wrongCount : wrongCount + 1
    };
    
    // 计算正确率
    updateData.currentCorrectRate = Math.round((updateData.correctCount / updateData.totalAnswered) * 100);
    
    // 如果回答错误，添加到错题列表
    if (!isCorrect) {
      const wrongAnswer = {
        id: currentQuestion.id || Math.floor(Math.random() * 1000000),
        title: currentQuestion.title,
        correctAnswer: answers[correctOptionIndex],
        userAnswer: answers[selectedOption]
      };
      updateData.wrongQuestions = [...wrongQuestions, wrongAnswer];
      
      // 将错题添加到本地存储的错题本中
      const errorItem = {
        id: currentQuestion.id || Math.floor(Math.random() * 1000000),
        title: currentQuestion.title,
        options: currentQuestion.options,
        selectedOption: selectedOption,
        correctOption: correctOptionIndex,
        analysis: currentQuestion.analysis
      };
      
      // 获取现有的错题数据
      const danxuanErrors = wx.getStorageSync('danxuanErrors') || [];
      
      // 检查是否已经存在相同的错题
      const isDuplicate = danxuanErrors.some(item => item.id === errorItem.id);
      if (!isDuplicate) {
        // 添加新错题
        danxuanErrors.push(errorItem);
        // 保存到本地存储
        wx.setStorageSync('danxuanErrors', danxuanErrors);
      }
      
      // 显示错误提示
      wx.showToast({
        title: `回答错误 ❌ 正确答案：${answers[correctOptionIndex]}`,
        icon: 'none',
        duration: 2000,
        mask: true
      });
    } else {
      // 显示正确提示
      wx.showToast({
        title: '回答正确 ✔️',
        icon: 'none',
        duration: 1500,
        mask: true
      });
    }
    
    // 一次性更新数据
    this.setData(updateData);
    
    // 检查是否完成了所有题目
    if (updateData.totalAnswered >= fixedGroupSize) {
      // 延迟显示完成提示，让用户有时间看到正确/错误提示
      setTimeout(() => {
        // 当前组已完成所有题目
        // 预计算模态框内容，减少字符串拼接
        const modalTitle = '本组刷题完成 ✨';
        const modalMessage = `第${selectedGroup + 1}组共答题 ${fixedGroupSize} 道，答对 ${updateData.correctCount} 道，答错 ${updateData.wrongCount} 道，正确率 ${updateData.currentCorrectRate}%`;
        
        // 存储做题记录
        this.saveUserRecord(selectedGroup + 1, fixedGroupSize, updateData.currentCorrectRate);
        
        this.showModal({
          title: modalTitle,
          message: modalMessage,
          buttons: [
            { text: '返回主页', primary: false },
            { text: '选择其他组', primary: false },
            { text: '重新刷本组', primary: true }
          ]
        });
      }, 1500);
    }
  },

  /**
   * 切换到下一题
   */
  nextQuestion: function () {
    const { currentIndex, totalQuestions, groupQuestions, selectedGroup, totalAnswered, correctCount, wrongCount, currentCorrectRate } = this.data;
    const fixedGroupSize = 30;
    
    // 检查是否还有下一题（按固定的30题计算）
    if (currentIndex < fixedGroupSize - 1 && currentIndex < groupQuestions.length - 1) {
      // 当前组还有下一题
      const nextIndex = currentIndex + 1;
      const nextQuestion = groupQuestions[nextIndex];
      
      // 安全检查：确保nextQuestion存在
      if (!nextQuestion) {
        console.error('下一题不存在:', nextIndex, groupQuestions.length);
        return;
      }
      
      // 一次性更新所有数据
      this.setData({
        currentIndex: nextIndex,
        currentQuestion: nextQuestion,
        selectedOption: null,
        isAnswered: false,
        hasSubmitted: false,
        correctOptionIndex: parseInt(nextQuestion.answer) - 1,
        isAnalysisExpanded: true
      });
    } else {
      // 当前组已完成所有题目，不需要重复显示提示框
      // 因为我们已经在submitAnswer函数中处理了完成提示
    }
  },
  
  /**
   * 显示组选择器
   */
  showGroupSelector: function () {
    this.setData({ showGroupSelector: true });
  },
  
  /**
   * 隐藏组选择器
   */
  hideGroupSelector: function () {
    this.setData({ showGroupSelector: false });
  },
  
  /**
   * 切换组
   */
  switchGroup: function (e) {
    const groupId = e.currentTarget.dataset.groupId;
    const groupSize = 30; // 固定每组30题
    
    // 显示加载状态
    this.setData({
      isLoading: true,
      showGroupSelector: false
    });
    
    // 加载选中组的题目
    this.loadGroupQuestions(groupId, groupSize)
      .then(groupQuestions => {
        // 一次性更新所有数据
        const updateData = {
          selectedGroup: groupId,
          groupQuestions: groupQuestions,
          currentIndex: 0,
          totalQuestions: groupSize,
          currentQuestion: groupQuestions.length > 0 ? groupQuestions[0] : this.data.currentQuestion,
          correctOptionIndex: groupQuestions.length > 0 ? parseInt(groupQuestions[0].answer) - 1 : 0,
          selectedOption: null,
          isAnswered: false,
          hasSubmitted: false,
          totalAnswered: 0,
          correctCount: 0,
          wrongCount: 0,
          currentCorrectRate: 0,
          wrongQuestions: [],
          isLoading: false
        };
        
        this.setData(updateData);
      })
      .catch(err => {
        console.error('切换组失败：', err);
        this.setData({ isLoading: false });
        wx.showToast({
          title: '切换组失败，请重试',
          icon: 'none',
          duration: 1500
        });
      });
  },

  /**
   * 重新刷题
   */
  restartQuiz: function () {
    this.showModal({
      title: '重新刷题',
      message: '选择刷题方式：',
      buttons: [
        { text: '返回主页', primary: false },
        { text: '选择其他组', primary: false },
        { text: '重新刷本组', primary: true }
      ]
    });
  },

  /**
   * 切换解析展开/折叠状态
   */
  toggleAnalysis: function () {
    this.setData({
      isAnalysisExpanded: !this.data.isAnalysisExpanded
    });
  },

  /**
   * 切换数据面板显示/隐藏
   */
  toggleDataPanel: function () {
    this.setData({
      showDataPanel: !this.data.showDataPanel
    });
  },

  /**
   * 显示弹窗
   */
  showModal: function (options) {
    this.setData({
      showModal: true,
      modalTitle: options.title || '',
      modalMessage: options.message || '',
      modalButtons: options.buttons || [{ text: '确定', primary: true }]
    });
  },

  /**
   * 弹窗按钮点击事件
   */
  modalAction: function (e) {
    const index = e.currentTarget.dataset.index;
    const button = this.data.modalButtons[index];
    
    this.setData({ showModal: false });
    
    // 处理弹窗按钮逻辑
    if (button.text === '重新刷题' || button.text === '重新刷本组') {
      this.resetQuiz();
    } else if (button.text === '选择其他组') {
      this.showGroupSelector();
    } else if (button.text === '返回主页') {
      this.goBack();
    } else if (button.text === '查看错题') {
      // 【V2.0拓展位】错题本功能：可跳转到错题页面
      wx.showToast({
        title: '错题功能将在V2.0版本开放',
        icon: 'none',
        duration: 1500
      });
    }
  },
  
  /**
   * 关闭弹窗（点击遮罩层）
   */
  hideModal: function () {
    this.setData({ showModal: false });
  },

  /**
   * 重置刷题状态
   */
  resetQuiz: function () {
    const { selectedGroup, groupSize } = this.data;
    
    // 重新加载当前组的题目
    this.setData({ isLoading: true });
    
    this.loadGroupQuestions(selectedGroup, groupSize)
      .then(groupQuestions => {
        // 一次性更新所有数据
        const updateData = {
          groupQuestions: groupQuestions,
          currentIndex: 0,
          totalQuestions: groupSize,
          currentQuestion: groupQuestions.length > 0 ? groupQuestions[0] : this.data.currentQuestion,
          selectedOption: null,
          isAnswered: false,
          hasSubmitted: false,
          correctOptionIndex: groupQuestions.length > 0 ? parseInt(groupQuestions[0].answer) - 1 : 0,
          isAnalysisExpanded: true,
          showDataPanel: false,
          totalAnswered: 0,
          correctCount: 0,
          wrongCount: 0,
          currentCorrectRate: 0,
          wrongQuestions: [],
          isLoading: false
        };
        
        this.setData(updateData);
      })
      .catch(err => {
        console.error('重置刷题失败：', err);
        this.setData({ isLoading: false });
        wx.showToast({
          title: '重置失败，请重试',
          icon: 'none',
          duration: 1500
        });
      });
  },

  /**
   * 保存用户做题记录
   */
  saveUserRecord: function (groupId, totalAnswered, correctRate) {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.zhanghao) {
      console.error('用户未登录，无法保存记录');
      return;
    }
    
    // 生成当前日期（YYYY-MM-DD格式）
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const username = userInfo.zhanghao;
    
    // 先查询是否存在相同用户、相同组的记录（不按日期限制）
    recordCollection.where({
      username: username,
      groupId: groupId
    }).get()
    .then(res => {
      if (res.data && res.data.length > 0) {
        // 存在记录，更新它
        const recordId = res.data[0]._id;
        recordCollection.doc(recordId).update({
          data: {
            totalAnswered: totalAnswered,
            correctRate: correctRate,
            date: date,
            updatedAt: new Date()
          }
        })
        .then(updateRes => {
          console.log('更新做题记录成功：', updateRes);
        })
        .catch(updateErr => {
          console.error('更新做题记录失败：', updateErr);
        });
      } else {
        // 不存在记录，添加新记录
        const recordData = {
          username: username,
          groupId: groupId,
          totalAnswered: totalAnswered,
          correctRate: correctRate,
          date: date,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        recordCollection.add({
          data: recordData
        })
        .then(addRes => {
          console.log('添加做题记录成功：', addRes);
        })
        .catch(addErr => {
          console.error('添加做题记录失败：', addErr);
        });
      }
    })
    .catch(queryErr => {
      console.error('查询做题记录失败：', queryErr);
      // 如果是集合不存在的错误，不影响用户体验
      if (queryErr.errCode !== -501007) {
        wx.showToast({
          title: '保存记录失败，请稍后重试',
          icon: 'none',
          duration: 1500
        });
      }
    });
  },

  /**
   * 返回首页
   */
  goBack: function () {
    wx.navigateBack({
      delta: 1
    });
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    // 清理缓存和占用内存的数据，避免内存泄漏
    this.setData({
      groupCache: {},
      groupQuestions: [],
      practiceGroups: [],
      questions: [],
      wrongQuestions: []
    });
    // 页面卸载时可保存数据到本地或云端
    // 【V2.0拓展位】批量导出题目：可添加导出逻辑
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    // 页面隐藏时可保存数据
  }
});