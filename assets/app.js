const $=id=>document.getElementById(id)
const articles=[...document.querySelectorAll('article')], buttons=[...document.querySelectorAll('[data-filter]')]
const shots=[['枫叶铁桥','Maple Bridge'],['天文台','Observatory'],['白桦林','Birch Grove'],['灯笼夜','Lantern Night']]
let choice='all',shot=0, lang='zh'
function scenery(step){
 shot=(shot+step+shots.length)%shots.length
 $('art').src='assets/hero'+shot+'.webp'
 $('place').textContent=shots[shot][+(lang==='en')]
}
function language(next){
 lang=next
 document.documentElement.lang=lang
 document.documentElement.dataset.ui=lang
 $('platform').options[0].text=lang==='zh'?'所有平台':'All platforms'
 scenery(0)
}
function update(){
 let count=0
 for(const el of articles){
 const show=(choice==='all'||el.dataset.cat===choice)&&($('platform').value==='all'||el.dataset.platform.includes($('platform').value))&&(!$('downloads').checked||el.dataset.download==='1')
 el.hidden=!show
 if(show)count++
 }
 for(const b of buttons)b.setAttribute('aria-pressed',String(choice===b.dataset.filter))
 $('count').textContent=count
 $('nothing').hidden=count>0
}
buttons.forEach(b=>b.onclick=()=>{choice=b.dataset.filter;update()})
$('clear').onclick=()=>{choice='all';$('platform').value='all';$('downloads').checked=false;update();buttons[0].focus()}
$('platform').onchange=$('downloads').onchange=update
$('lang').onclick=()=>{language(lang==='zh'?'en':'zh');try{localStorage.setItem('jack-lang',lang)}catch{}}
$('forward').onclick=()=>scenery(1)
$('back').onclick=()=>scenery(-1)
let preferred
try{preferred=localStorage.getItem('jack-lang')}catch{}
language(preferred==='en'||(!preferred&&!navigator.language.startsWith('zh'))?'en':'zh')
update()

const galleryData = {
  "hangnotes": [
    {
      "img": "assets/screens/hangnotes-1.png",
      "zh": "鼠标移到屏幕上沿，便签下方就会展开截止时间、文件入口和子任务。图中是 1.20.2 的示例待办。",
      "en": "Hover at the top edge to see the deadline, linked file and subtasks. This is a sample task in version 1.20.2."
    },
    {
      "img": "assets/screens/hangnotes-2.png",
      "zh": "深色模式下，当前便签和它的子任务一起展开。点文件名就能回到作业。",
      "en": "In dark mode the selected note opens above its checklist. Click the file name to return to the assignment."
    }
  ],
  "wordrail": [
    {
      "img": "assets/screens/wordrail-1.jpg",
      "zh": "列车停在初雪站。选出左侧单词的含义，沿途的风景会随练习进度改变。",
      "en": "At the first snowy stop, choose the meaning of the word on the left. The view changes as you progress."
    },
    {
      "img": "assets/screens/wordrail-2.jpg",
      "zh": "在声音面板中调节音乐和环境声。点「试听五连」，就能听到连对时的升调和奖励旋律。",
      "en": "Balance the music and ambient sound. The streak preview plays the rising cues and the five-answer reward."
    }
  ],
  "hci-pro": [
    {
      "img": "assets/screens/hci-pro-1.jpg",
      "zh": "在「戒指动作」里给不同次数的手势分配操作。截图使用默认配置，黑鲨 Ring 2 未连接。",
      "en": "The ring action panel maps gesture counts to commands. The default configuration is shown with the Black Shark Ring 2 disconnected."
    },
    {
      "img": "assets/screens/hci-pro-2.jpg",
      "zh": "连接前可以从概览检查戒指状态，再从侧栏切换音乐、视频、演示或快捷键模式。",
      "en": "Check the ring status in Overview and choose music, video, presentation or shortcut mode in the sidebar."
    }
  ],
  "byte": [
    {
      "img": "assets/screens/byte-1.png",
      "zh": "按住头部时，Byte 眯起眼睛，头顶冒出爱心。这是从 Mac 应用运行时截取的透明画面，已放大。",
      "en": "Hold the cat’s head to see it close its eyes and show a heart. This enlarged frame comes from the running Mac app’s transparent layer."
    },
    {
      "img": "assets/screens/byte-2.png",
      "zh": "平时小猫就坐在桌面上。它没有固定的主窗口，可以直接在猫身上互动。",
      "en": "The cat sits on the desktop. Interact with the cat itself without opening a main window."
    }
  ],
  "slate": [
    {
      "img": "assets/screens/slate-1.jpg",
      "zh": "开拍前填好片名、场次、镜号和条次，左边的场记板会同步更新。",
      "en": "Enter the production, scene, shot and take. The slate on the left updates as you type."
    },
    {
      "img": "assets/screens/slate-2.jpg",
      "zh": "进入全屏模式后，场次、镜号和条次占据画面中心，摄影机能直接拍下这一条的信息。",
      "en": "Full screen puts scene, shot and take in large type so the camera can record them at the start of the take."
    }
  ],
  "vex-override": [
    {
      "img": "assets/screens/vex-override-1.jpg",
      "zh": "从侧栏选择练习模式。红蓝两区、机器人和得分目标都能在同一视野里看清。",
      "en": "Choose a practice mode in the sidebar. The same view shows the robot, scoring targets and both sides of the field."
    }
  ],
  "daixu": [
    {
      "img": "assets/screens/daixu-1.png",
      "zh": "首页圆环显示观看时间，下方可以调整需要管理的应用和提醒。截图来自 Android 0.14.6 测试界面。",
      "en": "The timer shows viewing time. Use the controls below to choose apps and reminders. Captured in the Android 0.14.6 test build."
    },
    {
      "img": "assets/screens/daixu-2.png",
      "zh": "在时间条皮肤库里比较不同主题，选择一眼就能认出的进度提示。",
      "en": "Compare progress bar themes in the skin library and choose one that is easy to spot."
    }
  ],
  "airpoint": [
    {
      "img": "assets/screens/airpoint-1.png",
      "zh": "在「灵敏度」里分别调整水平、垂直移动和光标速度，找到舒服的转头幅度。截图采用默认设置。",
      "en": "Tune horizontal and vertical movement and cursor speed to suit your head movements. The default settings are shown."
    },
    {
      "img": "assets/screens/airpoint-2.png",
      "zh": "先戴好支持头部追踪的 AirPods Pro，再校准正前方。截图时没有连接耳机，角度读数为零。",
      "en": "Wear compatible AirPods Pro and calibrate your forward position. The angles read zero here because no headphones were connected."
    }
  ],
  "limedict": [
    {
      "img": "assets/screens/limedict-1.jpg",
      "zh": "选中一道题，按 ⌥ Z。青柠把题型、思路、步骤和易错点排在同一张卡里。图中使用示例问答，展示应用内置的讲解界面。",
      "en": "Select a problem and press ⌥ Z. The card explains the concept, steps and likely mistake. This is the app’s actual panel with a sample question and answer."
    }
  ],
  "fpv-sim": [
    {
      "img": "assets/screens/fpv-sim-1.jpg",
      "zh": "从第一人称视角接近厂房，观察立柱间距，提前选择穿过钢架的路线。图为模拟器试飞画面。",
      "en": "Approach the warehouse in first person and use the gaps between columns to plan a line through the frame. Captured during a simulator test flight."
    },
    {
      "img": "assets/screens/fpv-sim-2.jpg",
      "zh": "贴近地面穿过树林时，用树干在画面中的移动速度判断离障碍还有多远。",
      "en": "On a low forest pass, the speed of the trunks across the frame helps you judge your distance from obstacles."
    }
  ],
  "imu-air-mouse": [
    {
      "img": "assets/screens/imu-air-mouse-1.jpg",
      "zh": "在 IMU Studio 选择 USB、蓝牙或 Wi-Fi，再查看传感器数据。截图为离线状态，曲线区还没有读数。",
      "en": "Choose USB, Bluetooth or Wi-Fi in IMU Studio to see sensor data. This offline view has no live readings."
    }
  ],
  "sms-link": [
    {
      "img": "assets/screens/sms-link-1.jpg",
      "zh": "拍摄申请从确认申请人身份开始。图中是 SMS Link 的空白入口，没有提交表单。",
      "en": "The request flow starts with the organizer’s identity. This is the empty SMS Link intake screen. No request was submitted."
    }
  ],
  "echo": [
    {
      "img": "assets/screens/echo-1.jpg",
      "zh": "挑战模式开局的背包。选中武器后可查看说明和占格情况，决定把哪些物资带在身上。",
      "en": "The inventory at the start of a challenge. Select a weapon to see its details and footprint before deciding what to carry."
    },
    {
      "img": "assets/screens/echo-2.jpg",
      "zh": "视野跟着手电移动，顶部记录击杀进度。挑战模式每 30 秒自动保存一次，独立于剧情存档。",
      "en": "The flashlight guides your view and the top counter tracks kills. Challenge progress is saved every 30 seconds, separately from story saves."
    },
    {
      "img": "assets/screens/echo-3.jpg",
      "zh": "剧情模式提供五个存档格。这是未写入进度时的读档界面。",
      "en": "Story mode has five save slots. This is the load screen before any progress has been saved."
    }
  ],
  "cutbook": [
    {
      "img": "assets/screens/cutbook-1.jpg",
      "zh": "镜头顺序确定后，把配乐、动作、环境、转场和重音放在五条轨道上，逐帧检查声音有没有踩准切点。",
      "en": "Once the shots are in order, check music, action, ambience, transitions and accents against the cut, frame by frame."
    },
    {
      "img": "assets/screens/cutbook-2.jpg",
      "zh": "先选剪辑方向。用同一批素材尝试不同风格，再决定开场从哪个镜头切入。",
      "en": "Start with an editing style. Try different approaches to the same footage before choosing the opening shot."
    },
    {
      "img": "assets/screens/cutbook-3.jpg",
      "zh": "把想法拆成几个有时长的段落，提前看清哪里需要停留、哪里可以快切。",
      "en": "Break the idea into timed sections to see where to hold a shot and where to cut quickly."
    },
    {
      "img": "assets/screens/cutbook-4.jpg",
      "zh": "按项目方向匹配音乐与音效，在创建时间线前先把声音放在一起听。",
      "en": "Match music and effects to the brief, then audition them together before creating the timeline."
    },
    {
      "img": "assets/screens/cutbook-5.jpg",
      "zh": "12 组组合音效用橙线标出画面切点。可以试听、下载分轨，或直接放进项目。",
      "en": "An orange marker shows the cut in each of the 12 sound kits. Preview a kit, download its stems or add it to a project."
    },
    {
      "img": "assets/screens/cutbook-6.jpg",
      "zh": "音乐与音效库支持筛选和试听。每项旁边的 CC0 链接指向该素材的来源。",
      "en": "Filter and preview the library. The CC0 link beside each item opens its source page."
    }
  ]
}
const gallery = $('gallery')
let currentGallery = [], position = 0
function showShot(offset = 0) {
 position = (position + offset + currentGallery.length) % currentGallery.length
 const item = currentGallery[position]
 $('shot-image').src = item.img
 $('shot-image').alt = item[lang]
 $('shot-link').href = item.img
 $('shot-link').title = lang === 'zh' ? '查看原图' : 'Open full-size screenshot'
 $('shot-count').textContent = (position + 1) + ' / ' + currentGallery.length
 for (const code of ['zh','en']) $('shot-' + code).textContent = item[code]
 for (const button of [$('shot-prev'), $('shot-next')]) button.disabled = currentGallery.length < 2
 gallery.scrollTop = 0
}
document.querySelectorAll('[data-gallery]').forEach(button => {
 button.addEventListener('click', () => {
  currentGallery = galleryData[button.dataset.gallery]
  position = 0
  $('shot-name').textContent = button.closest('article').querySelector('h3').firstChild.textContent
  showShot()
  gallery.showModal()
 })
})
$('shot-prev').onclick = () => showShot(-1)
$('shot-next').onclick = () => showShot(1)
gallery.addEventListener('keydown', event => {
 if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
  event.preventDefault()
  showShot(event.key === 'ArrowLeft' ? -1 : 1)
 }
})
gallery.addEventListener('click', event => {
 if (event.target !== gallery) return
 const r = gallery.getBoundingClientRect()
 if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) gallery.close()
})
let finger
gallery.addEventListener('touchstart', e => { finger = e.touches.length === 1 ? e.touches[0] : null }, {passive:true})
gallery.addEventListener('touchend', e => {
 if (!finger) return
 const dx = finger.clientX - e.changedTouches[0].clientX
 const dy = finger.clientY - e.changedTouches[0].clientY
 finger = null
 if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)*1.5) showShot(dx > 0 ? 1 : -1)
}, {passive:true})
