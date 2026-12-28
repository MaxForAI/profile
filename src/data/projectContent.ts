export interface LocalizedText {
  en: string;
  zh: string;
}

interface CaseSection {
  id: string;
  title: LocalizedText;
  text: LocalizedText;
  steps?: { title: LocalizedText; text: LocalizedText }[];
  source?: { label: LocalizedText; href: LocalizedText };
}

export interface ProjectContent {
  caption: LocalizedText;
  archiveCover?: string;
  title: LocalizedText;
  description: LocalizedText;
  imageAlt: LocalizedText;
  projectNumber: number;
  updated: string;
  sections: CaseSection[];
  reading: { path: string; label: LocalizedText };
}

const copy = (zh: string, en: string): LocalizedText => ({ zh, en });

export const projectContents: Record<'projectOne' | 'projectTwo' | 'projectThree' | 'projectFour', ProjectContent> = {
  projectOne: {
    projectNumber: 1,
    updated: '2026-12-29',
    caption: copy('从组队到 72 小时开发', 'From team formation to demo day'),
    title: copy('AdventureX - 72 小时青年黑客松怎么安排？', 'AdventureX - How a 72-hour youth hackathon works'),
    description: copy(
      '我参与组织的这届 AdventureX 一共五天。第一天组队，中间三天连续开发 72 小时，最后一天做项目演示。这里是活动日程、导师支持和演示前的检查方法。',
      'I helped organize a five-day youth hackathon in China. Here is how teams formed, built a project in 72 hours and prepared for the final demo.'),
    imageAlt: copy('AdventureX 参加者在会场内的集体合照', 'AdventureX participants gathered in the main hall for a group photo'),
    sections: [
      {
        id: 'schedule',
        title: copy('为什么是五天的活动、72 小时的黑客松？', 'How do 72 hours fit into five days?'),
        text: copy(
          '72 小时只算开发时间。这届活动面向 26 岁以下的参与者，来自 50 多所高校的 200 多人组成了 40 多支队伍。组队和上台演示各占一天。',
          'The 72 hours covered the build itself. More than 200 participants under 26 from over 50 universities formed over 40 teams. We set aside a day at each end for meeting teammates and presenting the results.'),
        steps: [
          { title: copy('第一天 · 找队友', 'Day 1 · Meet teammates'), text: copy(
            '开幕式后组队。一个实用的开场问题是，你希望最后一天台下的人看到什么？',
            'Teams formed after the opening ceremony. A useful first question is what the audience should be able to see on the last day.') },
          { title: copy('第二到四天 · 动手做', 'Days 2–4 · Build'), text: copy(
            '连续 72 小时开发。现场提供开发工具、API、餐饮和住宿，遇到技术问题可以去工作坊或找导师。',
            'Teams had 72 hours to build, with access to development tools, APIs, workshops and mentors. Meals and accommodation were provided.') },
          { title: copy('第五天 · 现场演示', 'Day 5 · Show the result'), text: copy(
            '现场展示了 30 多个项目，随后是颁奖环节。这一届的奖金池为 5 万元。',
            'Teams presented over 30 projects before the awards ceremony. This edition had a prize pool of ¥50,000.') },
        ],
      },
      {
        id: 'demo',
        title: copy('演示前，怎么知道队友真的能用？', 'Can a teammate run the demo?'),
        text: copy(
          '拿一个需要登录的小工具举例。把入口发给没参与开发的队友，请他从头登录，保存一条记录，再换一个窗口把它找出来。只要其中一步还得靠开发者在旁边敲命令，就知道彩排时该先补哪里了。',
          'For a tool with a login, send the starting URL to someone who did not build it. Ask them to sign in, save one record and find it again in a fresh session. If the developer has to step in and run a command, you have found the next thing to fix before the demo.'),
      },
    ],
    reading: { path: '/blog/verify-ai-coding-devin/#section-2', label: copy('检查登录、保存和重新读取的四个步骤', 'Four checks for login, saving and reading a change back') },
  },
  projectTwo: {
    projectNumber: 2,
    updated: '2026-12-29',
    archiveCover: 'education.webp',
    caption: copy('对着考研数学真题追问', 'Ask about a step in a math solution'),
    title: copy('AI 教育 - 用 AI 助教读懂考研数学真题解析', 'AI Education - An AI math tutor for past exam papers'),
    description: copy(
      '考研数学解析里的一步没看懂，怎么向 AI 提问？这个原型把真题、参考答案和对话放在同一屏，用一道函数连续性题演示如何追问省略的推导。',
      'A split-screen AI math tutor puts an exam paper beside the conversation. Follow a calculus example from a skipped step to a question you can check.'),
    imageAlt: copy('左侧是考研数学一的真题与解析，右侧是 AI 对函数连续条件的解释', 'A calculus exam and worked solutions on the left, with the tutor explaining continuity on the right'),
    sections: [
      {
        id: 'example',
        title: copy('答案写着“连续”，中间省了哪一步？', 'Why does the solution say the function is continuous?'),
        text: copy(
          '截图里，左边是考研数学一的真题和答案，右边是围绕第一题展开的对话。参考解析把极限、函数值和结论挤在一行里。要是只问“选什么”，AI 把选项再念一遍，卡住的地方还在。',
          'The screenshot shows a past Chinese graduate entrance exam. In the first solution, the limit, the value of the function and the conclusion share one line. Asking for the right option again leaves that jump unexplained.'),
        steps: [
          { title: copy('先指明那一行', 'Point to the line'), text: copy(
            '“第一题，为什么要单独看 x = 0 时的函数值？请先别说选哪个。”',
            '“In question one, why do we evaluate the function separately at x = 0? Hold off on giving me the answer choice.”') },
          { title: copy('再拆开条件', 'Separate the conditions'), text: copy(
            '“请把函数值、左极限和右极限分别写出来。哪几个量相等，才能说它在这一点连续？”',
            '“Write down the value at zero and the limits from the left and right. Which of those quantities have to agree?”') },
          { title: copy('只改一个条件', 'Change one thing'), text: copy(
            '“假设左右极限都等于 1，只把零点的函数值改成 2。现在还连续吗？”此时极限存在，但和函数值不相等。',
            '“Both one-sided limits are 1. What if I change only the value at zero to 2?” The limit still exists, but the function is discontinuous there.') },
        ],
      },
      {
        id: 'check',
        title: copy('怎么检查 AI 有没有看错题？', 'How can you catch a misread formula?'),
        text: copy(
          '试卷和对话并排有个好处。让助教先复述分段函数里每一段的取值条件，眼睛往左一看就能核对。要是它把“等于零”和“不等于零”抄反了，先纠正题目，再继续算。上面三次提问是按截图设计的练习。',
          'With both panes open, ask the tutor to restate when each branch of the function applies. Look left and check whether it swapped “equal to zero” and “nonzero” before following the calculation. The three prompts above are exercises based on the screenshot.'),
      },
      {
        id: 'practice',
        title: copy('下一道练习怎么选？', 'Which question should come next?'),
        text: copy(
          '这个项目的设计思路是把资料检索和语言模型结合起来。要是刚才卡在左右极限，下一道可以挑一道两边极限不相等的分段函数题。请助教先从题库找题，再等你写完第一步给反馈。同样是复习连续性，练到的正好是上次没想通的地方。',
          'The idea behind this project was to combine retrieval with a language model. If the one-sided limits were the sticking point, ask for a piecewise function where those limits differ. Have the tutor wait for your first step before offering feedback.'),
      },
    ],
    reading: { path: '/#about', label: copy('第一次把期末考试题交给 ChatGPT 之后', 'What happened when I gave ChatGPT a question from my finals') },
  },
  projectThree: {
    projectNumber: 3,
    updated: '2026-12-29',
    archiveCover: 'beautytest.webp',
    caption: copy('用自拍匹配肤色色卡', 'Match a selfie to a color swatch'),
    title: copy('美美测 - 为什么 AI 测肤色，换个光线就变了？', 'BeautyTest - How lighting affects AI skin tone analysis'),
    description: copy(
      '同一个人，为什么两张自拍会匹配到不同色卡？用美美测的 iPhone 原型，看看照片里的光线、滤镜和取景怎样影响肤色分析，附一组对照拍摄方法。',
      'Why can two selfies match different color swatches? Use the BeautyTest iPhone prototype to see how to check lighting, filters and framing in a skin tone comparison.'),
    imageAlt: copy('美美测的选图界面，下方展示自拍对应的色卡名称和建议', 'BeautyTest showing a selected selfie, its matched color swatch and the text beneath the result'),
    sections: [
      {
        id: 'match',
        title: copy('色卡匹配到的是什么颜色？', 'What color does the app match?'),
        text: copy(
          '在这个用 Swift 做的 iOS 原型里，选一张照片，下面就会出现色卡匹配结果。截图里那张自拍背后有一盏暖色灯，墙面和脸上都带着黄色。应用拿到的就是这张照片里的颜色，光线和相机处理已经在里面了。',
          'Select a photo in this Swift prototype for iOS and a named swatch appears underneath it. In the screenshot, a warm light behind the subject gives the wall and the face a yellow cast. The pixels already include the effects of lighting and camera processing.'),
      },
      {
        id: 'comparison',
        title: copy('想比较两次结果，照片怎么拍？', 'How do you compare two photos?'),
        text: copy(
          '可以做一个小实验。先拍两张条件尽量一致的照片，再只换一个条件，看匹配结果会不会跟着变。这是复测方法，截图只展示了一次结果。',
          'Start with two photos taken under similar conditions. Then change just one thing and check the match again. This is a test you can try. The screenshot shows a single result.'),
        steps: [
          { title: copy('固定构图', 'Keep the framing'), text: copy(
            '用同一台手机和同一个镜头，在同一位置拍摄，尽量保持脸部大小和角度一致。',
            'Use the same phone, lens, distance and angle. Keep the face the same size in the frame.') },
          { title: copy('换一个光源', 'Change the light'), text: copy(
            '保留原片，关闭美颜和滤镜。分别在窗边和暖灯下拍一张，观察背景是否也偏色。',
            'Keep the original files and turn off beauty filters. Compare a shot near a window with one under a warm lamp. Check the background for a color shift too.') },
          { title: copy('把照片和色卡放在一起', 'Compare the pairs'), text: copy(
            '先看同一光线下两次是否一致，再比较不同光源下的结果。把光源和拍摄条件记在色卡旁边。',
            'Check whether repeated shots in the same light agree before comparing different lights. Record the conditions beside each swatch.') },
        ],
      },
      {
        id: 'limits',
        title: copy('一张照片能说明多少？', 'What can a single image tell you?'),
        text: copy(
          '色卡可以描述这张照片的观感。截图下方还有自动生成的护理文案，单凭颜色匹配无法验证这些建议，也无法据此判断皮肤健康状况。',
          'A swatch describes how the photo looks. The prototype also generated skincare text beneath it. A color match alone cannot validate those suggestions or establish a skin condition.'),
      },
    ],
    reading: { path: '/project-four/#photo', label: copy('拍食品配料表时，怎么处理反光和漏字？', 'How glare affects a food label scan') },
  },
  projectFour: {
    projectNumber: 4,
    updated: '2026-12-29',
    archiveCover: 'safeeat.webp',
    caption: copy('拍照识别食品配料表', 'Read a food label from a photo'),
    title: copy('放心吃吧 - AI 食品配料表识别工具', 'SafeEat - AI food label scanner for ingredient lists'),
    description: copy(
      '拍一张食品包装照片，AI 怎样识别配料表？用一瓶乌龙茶演示 iPhone 上的文字识别、配料解释和偏好标记，以及反光、曲面和漏字时怎么核对原标签。',
      'See how an AI food label scanner reads a bottle of oolong tea on iPhone. Follow the photo through OCR, ingredient explanations and a check against the package.'),
    imageAlt: copy('放心吃吧用乌龙茶瓶身照片识别配料表，结果列出水、乌龙茶、维生素 C 和碳酸氢钠等条目', 'SafeEat scanning an oolong tea bottle and displaying ingredients including water, tea, vitamin C and sodium bicarbonate'),
    sections: [
      {
        id: 'ingredients',
        title: copy('一瓶乌龙茶，AI 从配料表里读到了什么？', 'What did the scanner find on a bottle of oolong tea?'),
        text: copy(
          '看右边的结果页。除了水，应用把“乌龙茶”和“特级乌龙茶”分别列了出来，后面还有维生素 C 和碳酸氢钠。保留两个相似的茶名有个好处，拿起瓶子就能逐行对照，不用猜 AI 有没有把两项合成一项。',
          'The result lists water, oolong tea, premium oolong tea, vitamin C and sodium bicarbonate. Keeping the two similar tea names separate makes it much easier to check each entry against the bottle.'),
        steps: [
          { title: copy('识别包装文字', 'Read the label'), text: copy(
            '这款 iOS 应用使用 Apple Vision 做光学字符识别（OCR）。第一步是从照片里读出配料名称。',
            'The iOS app uses optical character recognition (OCR) in Apple Vision to extract ingredient names from the photo.') },
          { title: copy('逐项解释', 'Explain each item'), text: copy(
            '结果页在名称下面补了一行解释。比如“维生素 C”下面写着“抗氧化剂”。这行文字由应用补充，核对原文时要分开看。',
            'SafeEat adds a short note under each name. For instance, the app puts “antioxidant” below vitamin C. That second line is the app’s explanation.') },
          { title: copy('对照个人偏好', 'Check preferences'), text: copy(
            '应用会标出与个人设置匹配的条目。点名要找的配料没有出现时，先回到包装上再看一遍。',
            'The app highlights entries that match saved preferences. If an ingredient you are looking for seems to be missing, check the package directly.') },
        ],
      },
      {
        id: 'photo',
        title: copy('瓶身反光，配料识别不全怎么办？', 'What if glare hides part of the ingredient list?'),
        text: copy(
          '把右图放大，能看到瓶身中间有一道亮光，左右两侧的字也顺着曲面转了过去。换个角度避开反光，让文字正对镜头。整段文字拍不全时，转动瓶子分段拍，两张照片留一行重叠，核对开头和结尾有没有漏字。',
          'Look at the highlight down the middle of the bottle. The text also curves away on either side. Turn the bottle to move the glare off the print. If the list wraps around, take overlapping photos and use a shared line to check where one ends and the next begins.'),
      },
      {
        id: 'limits',
        title: copy('没有提示，就能确定不含某种配料吗？', 'Does a missing alert rule out an ingredient?'),
        source: {
          label: copy('香港食物安全中心的标签阅读提示', 'FDA guide to food allergens on labels'),
          href: copy('https://www.cfs.gov.hk/tc_chi/multimedia/multimedia_pub/multimedia_pub_fsf_231_04.html',
            'https://www.fda.gov/food/buy-store-serve-safe-food/food-allergies-what-you-need-know'),
        },
        text: copy(
          '不能。拍漏一行、读错一个字，都可能让匹配失效。截图里的绿色标签是原型界面的一部分，不能据此判断食品是否适合过敏人群。需要核实成分时，请直接查看包装上的配料表和过敏原声明。',
          'No. A cropped line or a misread word can prevent a match. The green badge in this prototype cannot establish whether a food is safe for someone with an allergy. Check the ingredient list and allergen statement on the package itself.'),
      },
    ],
    reading: { path: '/project-three/#comparison', label: copy('同一个人，换个光源会匹配到另一张色卡吗？', 'How to compare two photos under different lighting') },
  },
};
