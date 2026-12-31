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
    },
    {
      "img": "assets/screens/hangnotes-3.png",
      "zh": "在便签编辑器里把资料和子任务放在一起。做完一项就勾掉，回到屏幕顶边还可以直接打开关联的资料。",
      "en": "Attach the material and break a note into subtasks in the editor. Check off a step, then reopen the linked material from the top of the screen."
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
      "zh": "第五题答对时，五盏灯一起亮起。每次连对都会升调，点亮第五盏时还会听见一小段旋律。",
      "en": "The fifth correct answer lights the last lamp. The pitch rises on each hit and a short tune plays when all five are lit."
    },
    {
      "img": "assets/screens/wordrail-3.jpg",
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
    },
    {
      "img": "assets/screens/hci-pro-3.jpg",
      "zh": "切换到 PPT 模式后，在「戒指姿态」里查看可记录的姿势。录制动作需要连接黑鲨 Ring 2。",
      "en": "After switching to presentation mode, the ring posture panel shows the poses available to record. Recording requires a connected Black Shark Ring 2."
    }
  ],
  "byte": [
    {
      "img": "assets/screens/byte-1.png",
      "zh": "我在看画面，Byte 也趴在窗口边上。把鼠标移到它脸旁边，它会跟着看。",
      "en": "Byte rests on the edge of the window. Move the pointer near its face and its eyes follow."
    },
    {
      "img": "assets/screens/byte-2.png",
      "zh": "在浏览器里打开项目页，Byte 就坐在工具栏边。切换标签页时也能直接逗它。",
      "en": "While I browse a project, Byte sits by the toolbar. I can still play with it as I move between tabs."
    },
    {
      "img": "assets/screens/byte-3.png",
      "zh": "打字的时候，小猫从输入框下沿探出头来。不用切到另外一个窗口。",
      "en": "As I type, the cat peeks up from the bottom of the message box. There is no separate pet window to open."
    },
    {
      "img": "assets/screens/byte-4.png",
      "zh": "Byte 在程序坞上方趴下来，眼睛转起了圈，头顶还冒出几颗星星。",
      "en": "Byte lands just above the Dock with spinning eyes and a few stars over its head."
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
    },
    {
      "img": "assets/screens/slate-3.jpg",
      "zh": "第一条标为 NG，第二条标为好条。两次打板都留在记录里，板上的条次已自动走到 3。",
      "en": "I marked the first take NG and the second as a keeper. Both remain in the log, and the slate has advanced to take 3."
    }
  ],
  "vex-override": [
    {
      "img": "assets/screens/vex-override-1.jpg",
      "zh": "开始比赛，用键盘把红方机器人开进场内。顶部计时器正在走，底部手柄图显示操控状态。",
      "en": "I started the match and drove the red robot onto the field using the keyboard. The clock runs above the field and the controls appear below."
    },
    {
      "img": "assets/screens/vex-override-2.jpg",
      "zh": "从侧栏选择练习模式。红蓝两区、机器人和得分目标都能在同一视野里看清。",
      "en": "Choose a practice mode in the sidebar. The same view shows the robot, scoring targets and both sides of the field."
    },
    {
      "img": "assets/screens/vex-override-3.jpg",
      "zh": "选单人模式，设置机器人、起点和阵营。右边的缩略图能帮你对照起跑方向。",
      "en": "Choose solo play, configure the robot and pick a starting point and alliance. The field diagram shows which way the robot will face."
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
    },
    {
      "img": "assets/screens/airpoint-3.png",
      "zh": "在设备状态里检查头部追踪、权限和连接情况。截图时耳机与戒指均未连接。",
      "en": "The status panel shows head tracking, permissions and connections. Neither headphones nor a ring were connected for this capture."
    }
  ],
  "limedict": [
    {
      "img": "assets/screens/limedict-1.jpg",
      "zh": "选中一道题，按 ⌥ Z。青柠把题型、思路、步骤和易错点排在同一张卡里。图中使用示例问答，展示应用内置的讲解界面。",
      "en": "Select a problem and press ⌥ Z. The card explains the concept, steps and likely mistake. This is the app’s actual panel with a sample question and answer."
    },
    {
      "img": "assets/screens/limedict-2.jpg",
      "zh": "看完答案，直接在下方追问「如果先打折再涨价呢？」这段示例对话用同一件外套，解释了为什么顺序变了，结果却一样。",
      "en": "Ask a follow-up in the same panel. In this sample conversation, reversing the discount and the price rise gives the same result because the two multipliers commute."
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
    },
    {
      "img": "assets/screens/fpv-sim-3.jpg",
      "zh": "进入「自由飞行」，选择起飞点、飞控模式、碰撞和风力。相同的路线可以换一套条件再飞一次。",
      "en": "In Free Flight choose the launch point, controls, collisions and wind. Fly the same route again under different conditions."
    },
    {
      "img": "assets/screens/fpv-sim-4.jpg",
      "zh": "点击起飞，用 W 推油门。画面左侧保留了键盘提示，可以边飞边熟悉偏航、俯仰和横滚。",
      "en": "After takeoff I used W to raise the throttle. The keyboard guide stays on the left while you learn yaw, pitch and roll."
    }
  ],
  "imu-air-mouse": [
    {
      "img": "assets/screens/imu-air-mouse-1.jpg",
      "zh": "在 IMU Studio 选择 USB、蓝牙或 Wi-Fi，再查看传感器数据。截图为离线状态，曲线区还没有读数。",
      "en": "Choose USB, Bluetooth or Wi-Fi in IMU Studio to see sensor data. This offline view has no live readings."
    },
    {
      "img": "assets/screens/imu-air-mouse-2.jpg",
      "zh": "从 USB 切到 BLE，按名称选择要连接的蓝牙设备。截图停在连接前，没有填入模拟的传感器读数。",
      "en": "Switch from USB to BLE to choose a device by name. This capture stops before pairing, so the sensor values remain blank."
    },
    {
      "img": "assets/screens/imu-air-mouse-3.jpg",
      "zh": "切到 Wi-Fi 时，连接栏改为填写 ESP32 的数据地址。连上硬件后才能查看实时姿态和校准方向。",
      "en": "Wi-Fi mode asks for the ESP32 data address. Live orientation and direction calibration require a connected sensor."
    }
  ],
  "sms-link": [
    {
      "img": "assets/screens/sms-link-1.jpg",
      "zh": "我用一场校园剧彩排做测试，把时间、地点、30 秒预告片和两段演员采访写在同一个框里。这是本地示例，没有发出申请。",
      "en": "For this local example I entered a school rehearsal, its time and venue, a 30-second trailer and two cast interviews. No request was submitted."
    },
    {
      "img": "assets/screens/sms-link-2.jpg",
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
      "zh": "打开组合音效库，可以试听 12 组基础组合和 8 组快切音效。橙线标出画面切点，分轨下载包中也有切点表。",
      "en": "Browse 12 standard kits and 8 fast-cut kits. Orange lines mark the picture cuts. The stem downloads include cue sheets."
    },
    {
      "img": "assets/screens/cutbook-6.jpg",
      "zh": "音乐与音效库支持筛选和试听。每项旁边的 CC0 链接指向该素材的来源。",
      "en": "Filter and preview the library. The CC0 link beside each item opens its source page."
    },
    {
      "img": "assets/screens/cutbook-7.jpg",
      "zh": "切到英文界面后，刚才的毕业混剪项目仍然打开，镜头和声音保持在原来的时间点。",
      "en": "Switching to English keeps the graduation edit open with pictures and sounds at the same positions."
    }
  ],
  "ascii-cinema": [
    {
      "img": "assets/screens/ascii-cinema-1.jpg",
      "zh": "把 Byte 的录屏拖进字符影院，选「字符」和「彩色」。在 240 列的预览里，连小猫的轮廓都是一行行字符拼出来的。",
      "en": "I dropped a recording of Byte into ASCII Cinema and chose colored text. In this 240-column preview even the outline of the cat is built out of characters."
    },
    {
      "img": "assets/screens/ascii-cinema-2.jpg",
      "zh": "切到「满字符」，用色块拼出同一帧。比较窗外的天空和小猫的轮廓，就能看出两种渲染方式的差别。",
      "en": "Switch to block characters to see the same frame in solid color cells. Compare the sky and the outline of the cat in the two previews."
    },
    {
      "img": "assets/screens/ascii-cinema-3.jpg",
      "zh": "换一段 WordRail 的车窗风景，选 160 列和荧光绿。右侧可以调整亮度与对比度，边调边看夜景的细节。",
      "en": "For the WordRail clip I chose 160 columns and phosphor green. The brightness and contrast controls help bring out details in the night scene."
    },
    {
      "img": "assets/screens/ascii-cinema-4.jpg",
      "zh": "把车窗片段改成彩色、240 列、每秒 15 帧，分析后导出。这个 12 秒的无声示例从 2.33 MB 变成了约 0.32 MB 的网页。",
      "en": "I exported the window scene in color at 240 columns and 15 fps. This particular 12-second silent clip went from 2.33 MB to a web page of about 0.32 MB."
    },
    {
      "img": "assets/screens/ascii-cinema-5.jpg",
      "zh": "打开导出的网页，按播放就能看到夜色里的灯光在字符间移动。空格暂停，按 F 切换全屏。",
      "en": "Open the exported page and press play to watch the lights pass through rows of text. Space pauses playback and F toggles full screen."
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

function revealLinkedApp(){
 const target = articles.find(el => '#' + el.id === location.hash)
 if (!target || !target.hidden) return
 choice='all'
 $('platform').value='all'
 $('downloads').checked=false
 update()
 target.scrollIntoView({block:'start'})
}
window.addEventListener('hashchange',revealLinkedApp)
revealLinkedApp()
