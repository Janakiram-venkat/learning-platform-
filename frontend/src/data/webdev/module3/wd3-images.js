// Module 3, Section 3 — Responsive Images and Media.
//
// Authoring notes for whoever edits this next:
//  - PREREQUISITES. <img> with src and alt is Module 1. Module 2 has the box
//    model and flexbox. wd3-audit page 6 already said "an image is as wide as
//    the file" and promised this section would fix it, so page 1 picks that up
//    rather than re-arguing it. <picture> and <source> are introduced here and
//    join MODULE_3_TAGS.
//  - THE SANDBOX OWNS srcset ON EVERY <img>, which is the single most important
//    fact for grading this section. `applySample` in lib/webdev/sandbox.js maps
//    "cat.jpg" onto a built-in picture by OVERWRITING the img's srcset with a
//    data URI, and `attrOf` only mirrors `src` back (through data-webdev-src).
//    Measured consequences:
//      * `{ type: 'dom', selector: 'img[srcset]' }` passes on EVERY page that
//        uses a sample image, student or no student. Never write one.
//      * a student's own srcset on an <img> cannot be read back at all.
//      * `<source>` elements are untouched, so `source[srcset]`,
//        `source[media]` and their values all read exactly as typed.
//    So srcset/sizes on an <img> is taught in prose with a tip saying why it
//    cannot be previewed or graded, and the graded task builds a <picture>,
//    which is structurally checkable with `dom` alone.
//  - WHAT A <picture> ACTUALLY DOES IN THE FRAME, measured: the <source>
//    elements are visually ignored and the <img> fallback's sample is what
//    renders. Their srcset values ("mountain.jpg") have no base URL to resolve
//    against, and the img is the only element applySample rewrites. The tip on
//    page 9 says this in as many words, because a student who does not know it
//    will think their media conditions are broken.
//  - MEASUREMENTS, all taken in a real measure frame. `main` has 16px of
//    padding, so its content box is 327px at a 375px frame and 944px at a 992px
//    one:
//      1200x800 img, no CSS .................. 1200 x 800 (overflows by 825)
//      + max-width: 100% ..................... 312 x 800 at 375 (DISTORTED)
//      + max-width: 100% and height: auto .... 327 x 218 / 944 x 629
//      aspect-ratio: 16 / 9 with width: 100% .. 327 x 184 / 944 x 531
//      a 160x160 logo, max-width: 100% ....... stays 160
//      a 160x160 logo, width: 100% ........... blown up to 944
//    The 312 in the second row is not a typo: a 800px-tall image makes the
//    frame scroll vertically, and the scrollbar takes 15px off the width. Every
//    threshold in this file has more than 15px of margin for that reason.
//  - object-fit IS NOT MEASURABLE. The element's box is 160x120 whether the
//    value is `fill`, `cover` or `contain` — the property changes how the
//    picture is painted INSIDE that box, and no checker can see a raster. The
//    computed value is reliable (`cover` / `fill` / `contain` all report
//    verbatim), so page 4 grades the computed value plus the box geometry, and
//    page 3 says that is what it is doing.

/** Pages 1, 2, 6 and 7: a photo with the dimensions a real camera file has. */
const PHOTO_HTML = [
  '<main>',
  '  <h2>Spring kiln opening</h2>',
  '  <img class="shot" src="mountain.jpg" alt="The kiln yard on a clear morning"',
  '       width="1200" height="800">',
  '  <p>Saturday 18 April, ten until four.</p>',
  '  <img class="logo" src="logo.png" alt="Fernhill Pottery">',
  '</main>',
].join('\n');

/** Pages 3 and 4: three thumbnails that are not all the same shape. */
const THUMBS_HTML = [
  '<main>',
  '  <h2>In stock</h2>',
  '  <div class="row">',
  '    <img class="thumb" src="cat.jpg" alt="A breakfast bowl" width="1200" height="800">',
  '    <img class="thumb" src="logo.png" alt="A tall mug" width="800" height="800">',
  '    <img class="thumb" src="mountain.jpg" alt="A serving platter" width="1200" height="800">',
  '  </div>',
  '</main>',
].join('\n');

/** Pages 6 and 7: a banner that has to hold its shape at every width. */
const BANNER_HTML = [
  '<main>',
  '  <img class="banner" src="mountain.jpg" alt="The kiln yard on a clear morning">',
  '  <h2>Spring kiln opening</h2>',
  '  <p>Saturday 18 April, ten until four. Everything on the seconds shelf half price.</p>',
  '  <img class="logo" src="logo.png" alt="Fernhill Pottery">',
  '</main>',
].join('\n');

/** Pages 9 and 10: the art-direction picture, in div-free markup. */
const PICTURE_HTML = [
  '<main>',
  '  <picture>',
  '    <source media="(min-width: 768px)" srcset="mountain.jpg">',
  '    <source media="(min-width: 400px)" srcset="cat.jpg">',
  '    <img class="banner" src="logo.png" alt="The kiln yard on a clear morning">',
  '  </picture>',
  '  <h2>Spring kiln opening</h2>',
  '</main>',
].join('\n');

const PICTURE_STARTER_HTML = [
  '<main>',
  '  <img class="banner" src="logo.png" alt="The kiln yard on a clear morning">',
  '  <h2>Spring kiln opening</h2>',
  '</main>',
].join('\n');

const section = {
  id: 'wd3-images',
  title: 'Responsive Images and Media',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-fluid-images',
      type: 'content',
      title: 'max-width: 100%, and the other half of it',
      blocks: [
        {
          type: 'text',
          md: [
            'Section 1 page 6 said an image is as wide as the file and promised this',
            'section would deal with it. Here it is, and it is two declarations rather',
            'than one — which is why so many pages get it half right.',
            '',
            'A photograph off a phone is around 4000 pixels wide. Put it on a page with no',
            'CSS and it is 4000 pixels wide on every screen there is. The `width` and',
            '`height` attributes in the HTML, which real pages do carry, make it exactly as',
            'big as they say:',
            '',
            '```html',
            '<img src="kiln.jpg" alt="The kiln yard" width="1200" height="800">',
            '```',
            '',
            'That is 1200 pixels wide on a 375-pixel phone, sticking 825 pixels out of the',
            'side, and it is the most common single cause of a page that scrolls sideways.',
            '',
            '**The first declaration caps it:**',
            '',
            '```css',
            'img {',
            '  max-width: 100%;',
            '}',
            '```',
            '',
            '"Never wider than the box you are in." The image is now 327 pixels wide on',
            'that phone and the page has stopped scrolling. And it looks terrible, because',
            'the height has not changed.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'The `height="800"` is still in force, so you now have an image squeezed to 327',
            'wide and still 800 tall: a tower, with everybody in it stretched vertically.',
            'This is the half-done version you will see on real sites.',
            '',
            '**The second declaration fixes it:**',
            '',
            '```css',
            'img {',
            '  max-width: 100%;',
            '  height: auto;',
            '}',
            '```',
            '',
            '`height: auto` means "work the height out from the width and my real',
            'proportions". 327 wide, originally 1200 by 800, so 218 tall. The image is the',
            'right shape at every width, and those two lines are the whole of responsive',
            'images for most pages.',
            '',
            'It is worth writing them on the `img` element itself, unscoped, as the first',
            'thing in a new stylesheet. There is almost never a reason to want an image',
            'wider than its container, and doing it once means you cannot forget it on the',
            'one image that matters.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**Why `max-width` and not `width`.**',
            '',
            '`width: 100%` looks like it does the same thing, and on a big photo it does.',
            'The difference shows up on a small image:',
            '',
            '| The image | `max-width: 100%` | `width: 100%` |',
            '| --- | --- | --- |',
            '| A 1200px photo in a 944px column | 944px, correct | 944px, correct |',
            '| A 160px logo in a 944px column | **160px**, correct | **944px**, a disaster |',
            '',
            '`width: 100%` is an instruction: *be as wide as your container*. So it blows a',
            '160-pixel logo up to 944 pixels, where it is a blurry mess, and it will do that',
            'to every icon and avatar on the page.',
            '',
            '`max-width: 100%` is a limit: *do not exceed your container*. A small image is',
            'already inside the limit, so nothing happens to it. That is the behaviour you',
            'want from a rule you are applying to every image on the site, and it is the',
            'Module 2 ceiling-not-a-size lesson for the third time.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A photo and a logo under one rule',
          tabs: ['html', 'css'],
          files: {
            html: PHOTO_HTML,
            css: [
              'main {',
              '  padding: 16px;',
              '}',
              '',
              '/* One rule for every image on the page. */',
              'img {',
              '  max-width: 100%;',
              '  height: auto;',
              '}',
            ].join('\n'),
          },
          caption:
            'The photo fits whatever width you press above the preview, and the logo stays its own small size. Now change max-width to width and press Run: the photo is unchanged and the logo is blown up to the full width of the column, which is why the rule you apply to every image has to be the limit rather than the instruction. Then delete the height: auto line and watch the photo turn into a tower.',
        },
        {
          type: 'tip',
          md: [
            'The images in this course are built into the sandbox and there are three of',
            'them: `cat.jpg`, `mountain.jpg` and `logo.png`. Writing any other file name',
            'gives you a broken image showing its alt text, which is the best argument for',
            'alt text there is.',
            '',
            'The first two are landscape and the third is square, which is deliberate —',
            'page 3 needs images that are not all the same shape.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-fluid-image-task',
      type: 'task',
      title: 'Make the photo fit, and leave the logo alone',
      required: true,
      prompt: [
        'A 1200 by 800 photo and a small square logo, in a column with 16px of padding.',
        'The photo is sticking 825 pixels out of the side of the page.',
        '',
        'Write **one rule for `img`** that fixes the photo and does nothing at all to the',
        'logo:',
        '',
        '1. `max-width: 100%`',
        '2. `height: auto`',
        '',
        'Both of them. `max-width` on its own leaves the photo squeezed to the right',
        'width and still 800 pixels tall, and one of the checks measures exactly that.',
        '',
        'Leave the `width="1200"` and `height="800"` attributes in the HTML. Real pages',
        'carry them — they tell the browser what shape the image is before it has',
        'downloaded it — and removing them is not the fix.',
        '',
        'Graded at **375px** and **992px**. At 375 the photo should be around **327**',
        'wide and **218** tall — the right 3:2 shape, whatever the exact numbers — and at',
        '992 it should fill the column, a little over **900** wide. The logo should be',
        '**160** by **160** at both.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: PHOTO_HTML,
        css: [
          'main {',
          '  padding: 16px;',
          '}',
          '',
          '/* One rule for img, with two declarations in it. */',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // The overflow itself, first.
          type: 'layout',
          selector: '.shot',
          box: 'width',
          max: 340,
          at: 375,
          message:
            'At 375px the photo is still far wider than the screen. The width="1200" attribute makes it exactly 1200 pixels wide until some CSS says otherwise, and max-width: 100% is what says otherwise.',
        },
        {
          // ...then the half-done version, which is the whole reason this task
          // exists. 800 tall against the 218 it should be.
          type: 'layout',
          selector: '.shot',
          box: 'height',
          max: 300,
          at: 375,
          message:
            'The photo is the right width now and still 800 pixels tall, so it is squeezed into a tower. The height="800" attribute is still in force: height: auto is what tells the browser to work the height out from the width and the real proportions instead.',
        },
        {
          // ...and the ratio has to be right, not merely small.
          // A range, for the scrollbar reason noted above: 327 wide gives 218
          // tall and 312 wide gives 208, and both are correct answers.
          type: 'layout',
          selector: '.shot',
          box: 'height',
          min: 195,
          max: 240,
          at: 375,
          message:
            'At 375px the photo should be about 218 pixels tall, which is 327 wide at its real 3:2 proportions. A height that is some other number means the height has been set to a value rather than left to work itself out.',
        },
        {
          // A floor rather than an approx. The column is 944px wide, but a tall
          // page gives the grading frame a vertical scrollbar, which takes 15px
          // off and makes it 929 — and which of the two you get depends on how
          // tall the rest of the page happens to be. An uncapped photo is 1200
          // and a capped one is over 900 either way, so a floor says the same
          // thing without depending on a scrollbar.
          type: 'layout',
          selector: '.shot',
          box: 'width',
          min: 900,
          at: 992,
          message:
            'At 992px the photo should fill the column, which is a little over 900 pixels wide. If it is still 1200 the cap is not applying; if it is much narrower, something has given it a width of its own.',
        },
        {
          // The `width: 100%` route: correct on the photo, ruinous on the logo.
          type: 'layout',
          selector: '.logo',
          box: 'width',
          approx: 160,
          tolerance: 4,
          at: 992,
          message:
            'The logo has been blown up from 160 pixels to the full width of the column, which means the rule says width: 100% rather than max-width: 100%. A width is an instruction to fill the container and a max-width is a limit — and a limit does nothing to an image that is already inside it.',
        },
        {
          type: 'cssRule',
          selector: 'img',
          prop: 'max-width',
          value: '100%',
          message:
            'There is no max-width: 100% on img. Write the rule for the img element rather than for one class: there is almost never a reason to want an image wider than its container, so this is a rule worth applying to all of them at once.',
        },
        {
          type: 'cssRule',
          selector: 'img',
          prop: 'height',
          value: 'auto',
          message:
            'There is no height: auto on img. Without it the height attribute in the HTML stays in force, and capping the width alone is what squeezes a photo into a tower.',
        },
        {
          // Deleting the attributes is the other way to make the symptom go.
          type: 'dom',
          selector: 'img',
          attr: 'width',
          attrValue: '1200',
          message:
            'The width="1200" attribute has been removed from the photo. Real pages carry it, because it is how the browser knows what shape an image is before it has finished downloading — and taking it out is dodging the exercise rather than doing it.',
        },
        {
          type: 'style',
          selector: 'main',
          prop: 'padding-top',
          not: '0px',
          at: 992,
          message:
            'The padding has come off main. The column was correct as it was; the photo was the problem.',
        },
      ],
      hint: [
        'One rule, two declarations, on the element rather than on a class:',
        '',
        '```css',
        'img {',
        '  max-width: 100%;',
        '  height: auto;',
        '}',
        '```',
        '',
        'The pairing is the thing to remember, because each line without the other is a',
        'bug you will see on real sites. `max-width: 100%` alone gives you a photo of the',
        'right width and the wrong shape. `height: auto` alone does nothing at all,',
        'because the width is still 1200 and the height is being worked out from it',
        'faithfully.',
        '',
        'And it has to be `max-width`, not `width`. Press 992 above the preview and look',
        'at the logo: under `max-width: 100%` it stays 160 pixels, and under',
        '`width: 100%` it is stretched across the whole column.',
      ].join('\n'),
      solution: {
        html: PHOTO_HTML,
        css: [
          'main {',
          '  padding: 16px;',
          '}',
          '',
          'img {',
          '  max-width: 100%;',
          '  height: auto;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-object-fit',
      type: 'content',
      title: 'object-fit: images that are not all the same shape',
      blocks: [
        {
          type: 'text',
          md: [
            'Page 1 solved the problem of an image that is too big. Here is the other one,',
            'and it turns up the moment you build a grid of anything.',
            '',
            'You have a row of thumbnails and you want them all the same size, because a',
            'row of different-sized boxes looks like a mistake. So you give them a size:',
            '',
            '```css',
            '.thumb {',
            '  width: 160px;',
            '  height: 120px;',
            '}',
            '```',
            '',
            'And the square ones come out squashed. Of course they do — you have told a',
            '800 by 800 image to be 160 by 120, and it has obeyed you by stretching. This',
            'is the default behaviour and it has a name: `object-fit: fill`, "distort me to',
            'fit the box".',
            '',
            '**`object-fit` decides what an image does when its box is a different shape',
            'from the image.**',
            '',
            '| Value | What happens |',
            '| --- | --- |',
            '| `fill` | Stretched to fit the box exactly. The default, and almost never right. |',
            '| `cover` | Scaled until it fills the box, and the overflow is **cropped**. |',
            '| `contain` | Scaled until it all fits, leaving **empty space** at two sides. |',
            '| `none` | Not scaled at all. Shows the middle at full size. |',
            '',
            '```css',
            '.thumb {',
            '  width: 160px;',
            '  height: 120px;',
            '  object-fit: cover;',
            '}',
            '```',
            '',
            '`cover` is the one you want nine times out of ten: every thumbnail is exactly',
            'the same size, nothing is distorted, and the cost is that the edges of the odd',
            'ones out are trimmed off.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**`cover` crops, and sometimes it crops the wrong thing.** A tall photograph',
            'in a wide box loses its top and bottom, which for a portrait means the head.',
            'There is a companion property for that:',
            '',
            '```css',
            '.thumb {',
            '  object-fit: cover;',
            '  object-position: top;',
            '}',
            '```',
            '',
            '`object-position` says which part of the image to keep, with the same values',
            '`background-position` takes — `top`, `center` (the default), `bottom`, or a',
            'pair of percentages. For photographs of people, `top` is usually the right',
            'answer and nobody ever remembers to write it.',
            '',
            '`contain` is the choice when cropping is unacceptable: a product photo where',
            'the edges are the product, a diagram, a logo. You get the whole image and some',
            'empty space, and giving the box a background colour makes the space look',
            'deliberate rather than broken.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same three images, four ways',
          tabs: ['html', 'css'],
          files: {
            html: THUMBS_HTML,
            css: [
              'main {',
              '  padding: 16px;',
              '}',
              '',
              '.row {',
              '  display: flex;',
              '  gap: 12px;',
              '}',
              '',
              '/* Two of these images are 3:2 and one is square. The boxes are 4:3. */',
              '.thumb {',
              '  width: 160px;',
              '  height: 120px;',
              '  object-fit: cover;',
              '  background-color: #fff8e7;',
              '}',
            ].join('\n'),
          },
          caption:
            'All three boxes are the same size and nothing is distorted. Change cover to fill and press Run, and look at the middle one: it is square and it has been squashed into a 4:3 box. Then try contain, which letterboxes it against the cream background instead, and none, which shows the middle of each image at full size and clips the rest.',
        },
        {
          type: 'warning',
          md: [
            '**`object-fit` is the one thing in this section the checks cannot measure, and',
            'it is worth knowing why.**',
            '',
            'The box is 160 by 120 whatever the value is. `object-fit` does not change the',
            'element at all — it changes how the picture is painted *inside* the element,',
            'and a check can measure a box but cannot look at a photograph.',
            '',
            'So the next task grades two things: the computed value of `object-fit`, which',
            'is reliable, and the size of the box, which proves the thumbnails really are',
            'all the same. Whether the crop looks good is for your eyes, which is what the',
            'preview is for.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-object-fit-task',
      type: 'task',
      title: 'A row of thumbnails that are all the same size',
      required: true,
      prompt: [
        'Three thumbnails. Two of the images are 3:2 and one is square, and at the',
        'moment the square one is visibly squashed into its box.',
        '',
        'Give `.thumb`:',
        '',
        '1. A `width` of **160px** and a `height` of **120px**, so all three boxes match',
        '2. `object-fit: cover`, so the odd one out is cropped rather than distorted',
        '',
        '`contain` also stops the distortion, by leaving empty space at the sides instead',
        'of cropping. For a row of thumbnails that is the wrong trade and one of the',
        'checks says so.',
        '',
        'Remember from the last page that the crop itself cannot be measured — the box is',
        '160 by 120 either way. The checks read the computed `object-fit` and measure the',
        'boxes; look at the preview to see whether it is actually right.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: THUMBS_HTML,
        css: [
          'main {',
          '  padding: 16px;',
          '}',
          '',
          '/* The row is done. The thumbnails need a size and a fit. */',
          '.row {',
          '  display: flex;',
          '  gap: 12px;',
          '}',
          '',
          '.thumb {',
          '  background-color: #fff8e7;',
          '}',
          '',
        ].join('\n'),
      },
      checks: [
        {
          type: 'layout',
          selector: '.thumb',
          box: 'width',
          approx: 160,
          tolerance: 1,
          every: true,
          message:
            'The three thumbnails are not all 160 pixels wide. Without a width each one is as wide as its own file, which is what makes a row of thumbnails look like a mistake.',
        },
        {
          type: 'layout',
          selector: '.thumb',
          box: 'height',
          approx: 120,
          tolerance: 1,
          every: true,
          message:
            'The three thumbnails are not all 120 pixels tall. They need a height as well as a width, or two of them are 3:2 and one is square and the row is uneven.',
        },
        {
          // `contain` also removes the distortion and is the wrong trade here.
          type: 'style',
          selector: '.thumb',
          prop: 'object-fit',
          not: 'contain',
          every: true,
          message:
            'This is done with object-fit: contain, which stops the distortion by shrinking the square image until it fits and leaving empty space down two sides. For a row of thumbnails that reads as a gap rather than as a decision. cover fills the box and crops the edges instead, which is what you want when the boxes have to match.',
        },
        {
          type: 'style',
          selector: '.thumb',
          prop: 'object-fit',
          value: 'cover',
          every: true,
          message:
            'The thumbnails have no object-fit: cover. The default is fill, which stretches each image to the exact shape of its box — so the square one comes out squashed.',
        },
        {
          // The over-broad route: `img { width: 160px }` catches nothing else
          // on this page, but a size on the row itself is a real mistake.
          type: 'layout',
          selector: '.row',
          box: 'width',
          min: 400,
          message:
            'The row has picked up a width of its own, so the size has gone on the container rather than on the images. The row should be as wide as its three thumbnails and two gaps, which is 504 pixels.',
        },
        {
          type: 'dom',
          selector: '.thumb',
          count: 3,
          message:
            'There are no longer three thumbnails. Deleting the square one does make the row even, and it is not what was asked.',
        },
        {
          type: 'layout',
          selector: '.thumb',
          rel: 'sameRow',
          message:
            'The thumbnails are no longer side by side. The flex row was already in the starter, so if they have stacked, something in the new rule has broken it — check that the width and height went on .thumb and not on .row.',
        },
      ],
      hint: [
        'Three declarations added to the rule that is already there:',
        '',
        '```css',
        '.thumb {',
        '  width: 160px;',
        '  height: 120px;',
        '  object-fit: cover;',
        '  background-color: #fff8e7;',
        '}',
        '```',
        '',
        'The order to think about it in: the width and height make the boxes match, which',
        'is what you wanted, and that is what causes the distortion. `object-fit: cover`',
        'is then the instruction about what to do with an image that is the wrong shape',
        'for the box it has been given — scale it until it fills, and trim what hangs',
        'over.',
        '',
        'Look at the middle image in the preview before and after. Under the default',
        '`fill` the square mug is noticeably squashed; under `cover` it is the right shape',
        'with its left and right edges trimmed off.',
      ].join('\n'),
      solution: {
        html: THUMBS_HTML,
        css: [
          'main {',
          '  padding: 16px;',
          '}',
          '',
          '.row {',
          '  display: flex;',
          '  gap: 12px;',
          '}',
          '',
          '.thumb {',
          '  width: 160px;',
          '  height: 120px;',
          '  object-fit: cover;',
          '  background-color: #fff8e7;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-quiz-images',
      type: 'quiz',
      title: 'Check-in: images that fit',
      required: true,
      questions: [
        {
          q: 'You add `max-width: 100%` to a 1200 by 800 image with `width` and `height` attributes. What does it look like on a phone?',
          options: [
            'Correct.',
            'The right width and still 800 pixels tall, so stretched into a tower.',
            'Unchanged — the attributes win.',
            'Hidden.',
          ],
          answerIndex: 1,
          explanation:
            'The cap fixes the width and the `height="800"` attribute is still in force, so you get an image squeezed to 327 wide and still 800 tall. `height: auto` is the other half: it tells the browser to work the height out from the width and the image\'s real proportions. The pair is what you want, and each line alone is a bug you can find on real sites.',
        },
        {
          q: 'Why `max-width: 100%` rather than `width: 100%` as a rule for every image on a site?',
          options: [
            '`width` does not work on images.',
            '`width: 100%` would blow a small logo up to the full width of its column.',
            '`max-width` is faster.',
            'They are identical.',
          ],
          answerIndex: 1,
          explanation:
            'A width is an instruction to fill the container, so a 160px logo in a 944px column becomes 944px of blur. A max-width is a limit, and a small image is already inside it, so nothing happens to it. On a big photo the two behave the same, which is why the difference catches people out only after they have shipped it.',
        },
        {
          q: 'A square image is in a 160 by 120 box. What does `object-fit: cover` do?',
          options: [
            'Stretches it to 160 by 120.',
            'Scales it until it fills the box and crops what hangs over.',
            'Shrinks it until it all fits, leaving empty space at two sides.',
            'Leaves it at its own size.',
          ],
          answerIndex: 1,
          explanation:
            '`cover` fills the box and trims the overflow, so every thumbnail is the same size and nothing is distorted. `contain` is the one that leaves empty space, `fill` is the stretching default, and `none` leaves the image at its own size and clips it. If `cover` is cropping the wrong part, `object-position: top` moves what it keeps.',
        },
        {
          q: 'Why can a check not tell whether `object-fit: cover` looks right?',
          options: [
            'The computed value is unreliable.',
            'The element\'s box is the same size whatever the value is — the property changes how the picture is painted inside it.',
            '`object-fit` only works on background images.',
            'Images are not measurable at all.',
          ],
          answerIndex: 1,
          explanation:
            '160 by 120 is 160 by 120 whether the value is `fill`, `cover` or `contain`, and a check can measure a box but cannot look at a photograph. So the task grades the computed value, which is reliable, plus the size of the box, which proves the thumbnails match — and leaves whether the crop is a good one to your eyes.',
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-aspect-ratio',
      type: 'content',
      title: 'aspect-ratio, and reserving the space',
      blocks: [
        {
          type: 'text',
          md: [
            'There is a third problem with images and it is about **time** rather than',
            'size.',
            '',
            'An image arrives after the HTML does. So for the first moment of a page\'s',
            'life the browser knows there is an image and not how big it is, lays the page',
            'out with nothing there, and then has to lay it out again when the file turns',
            'up. The visible effect is the thing where you go to tap a link and the page',
            'jumps and you tap an advert instead. It is called **layout shift** and it is',
            'the most irritating thing on the mobile web.',
            '',
            'The fix is to tell the browser the shape in advance. `width` and `height`',
            'attributes do it — that is what they are for, and it is why page 2 would not',
            'let you delete them. And there is a CSS property that does it directly:',
            '',
            '```css',
            '.banner {',
            '  width: 100%;',
            '  aspect-ratio: 16 / 9;',
            '  object-fit: cover;',
            '}',
            '```',
            '',
            '**`aspect-ratio` fixes the proportions of a box.** Give it a width and the',
            'height follows: at 944 pixels wide a 16:9 box is 531 tall, and at 327 wide it',
            'is 184. The space is reserved before the image exists, so nothing moves when',
            'it arrives.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'It works on any element, not just images, and that is where it is most',
            'useful:',
            '',
            '```css',
            '/* A square card, at every width. */',
            '.tile {',
            '  aspect-ratio: 1 / 1;',
            '}',
            '',
            '/* A video embed that keeps its shape. */',
            '.video {',
            '  aspect-ratio: 16 / 9;',
            '}',
            '```',
            '',
            'Before `aspect-ratio` existed, holding a box at a fixed shape took a trick',
            'involving `padding-bottom: 56.25%` and an absolutely positioned child, which',
            'worked and was unreadable. You will still find it in older stylesheets. It is',
            'one declaration now.',
            '',
            '**`aspect-ratio` and `object-fit` are a pair.** The ratio decides the shape of',
            'the box, and the image inside it is almost certainly a different shape — which',
            'is exactly the situation page 3 was about. So `aspect-ratio` without',
            '`object-fit: cover` gives you a correctly shaped box with a distorted picture',
            'in it, and the two are nearly always written together.',
            '',
            'One thing to watch: a `height` beats an `aspect-ratio`, because a real height',
            'is more specific than a rule for working one out. That includes a `height`',
            'attribute in the HTML, which is why an image with `height="800"` on it needs',
            '`height: auto` before an `aspect-ratio` can do anything.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A banner that is 16:9 at every width',
          tabs: ['html', 'css'],
          files: {
            html: BANNER_HTML,
            css: [
              'main {',
              '  padding: 16px;',
              '}',
              '',
              'img {',
              '  max-width: 100%;',
              '  height: auto;',
              '}',
              '',
              '/* The shape is fixed; only the size changes. */',
              '.banner {',
              '  width: 100%;',
              '  aspect-ratio: 16 / 9;',
              '  object-fit: cover;',
              '}',
            ].join('\n'),
          },
          caption:
            'Press 375 and then 1200 above the preview: the banner changes size and never changes shape. Then change the ratio to 1 / 1 and press Run to see a square one, and to 21 / 9 for a cinema strip. Finally delete the object-fit line and look closely at the picture: the box is still exactly 16:9 and the image inside it is now stretched to match, which is why the two belong together.',
        },
      ],
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-aspect-ratio-task',
      type: 'task',
      title: 'A banner that holds its shape',
      required: true,
      prompt: [
        'The banner at the top of this page is whatever shape its file happens to be,',
        'and it changes shape as the column gets narrower.',
        '',
        'Pin it to a widescreen shape at every width:',
        '',
        '1. Give `.banner` a `width` of **100%**',
        '2. Give it an `aspect-ratio` of **16 / 9**',
        '3. Give it `object-fit: cover`, because the file is 3:2 and the box now is not',
        '',
        'All three. Without the `object-fit` you get a correctly shaped box with a',
        'stretched picture in it, and one of the checks watches for that.',
        '',
        'Do not use a fixed `height`. A height beats an aspect-ratio, and it is the thing',
        'the ratio exists to replace — the whole point is that the shape holds while the',
        'size changes.',
        '',
        'Leave the logo at the bottom alone.',
        '',
        'Graded at **375px** and **992px**. At 375 the banner should be around **327**',
        'wide and **184** tall; at 992 it should fill the column and be around **531**',
        'tall. Both of those are 16:9, which is the thing being tested — the checks',
        'accept a range rather than one number, because a tall page gives the grading',
        'frame a scrollbar and that moves every width by about 15 pixels.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: BANNER_HTML,
        css: [
          'main {',
          '  padding: 16px;',
          '}',
          '',
          '/* Already done, from page 2. */',
          'img {',
          '  max-width: 100%;',
          '  height: auto;',
          '}',
          '',
          '/* The banner needs three declarations. */',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // The ratio at the narrow end...
          type: 'layout',
          selector: '.banner',
          box: 'height',
          min: 165,
          max: 200,
          at: 375,
          message:
            'At 375px the banner is not about 184 pixels tall, which is what 16:9 comes to in a 327px column. If it is 218 the image is still at its own 3:2 proportions; if it is some other number, a fixed height has been set.',
        },
        {
          // ...and at the wide one, which is what a fixed height cannot do.
          type: 'layout',
          selector: '.banner',
          box: 'height',
          min: 500,
          max: 560,
          at: 992,
          message:
            'At 992px the banner is not about 531 pixels tall, which is 16:9 of the 944px column. A height in pixels can be right at one width and never at both — that is what aspect-ratio is for.',
        },
        {
          type: 'layout',
          selector: '.banner',
          box: 'width',
          min: 900,
          at: 992,
          message:
            'At 992px the banner should fill the 944px column. It needs width: 100% — the file is only 240 pixels wide, so without it there is nothing for the ratio to be a ratio of.',
        },
        {
          // The box is the right shape and the picture inside it is stretched:
          // the half-done version, exactly as on page 2.
          type: 'style',
          selector: '.banner',
          prop: 'object-fit',
          value: 'cover',
          at: 992,
          message:
            'The banner has no object-fit: cover. The box is 16:9 now and the file is 3:2, so the default fill is stretching the picture to match the box. aspect-ratio and object-fit are nearly always written together for exactly this reason.',
        },
        {
          type: 'cssRule',
          selector: '.banner',
          prop: 'aspect-ratio',
          value: '16',
          message:
            'There is no aspect-ratio on .banner. Two heights in two media queries could hit both of the measured numbers; one aspect-ratio is right at every width in between as well.',
        },
        {
          // The over-broad route: the ratio on `img` catches the logo and turns
          // a square mark into a letterbox.
          type: 'style',
          selector: '.logo',
          prop: 'aspect-ratio',
          not: '16 / 9',
          at: 992,
          message:
            'The logo has been given the 16:9 ratio as well, so the rule is on img rather than on .banner. It is a square mark and the ratio would letterbox it.',
        },
        {
          type: 'layout',
          selector: '.logo',
          box: 'height',
          approx: 160,
          tolerance: 4,
          at: 992,
          message:
            'The logo is no longer 160 pixels tall, so something has reached further than .banner. It should be untouched at its own size.',
        },
      ],
      hint: [
        'One new rule:',
        '',
        '```css',
        '.banner {',
        '  width: 100%;',
        '  aspect-ratio: 16 / 9;',
        '  object-fit: cover;',
        '}',
        '```',
        '',
        'Why all three are needed. `width: 100%` gives the box a width — the file is only',
        '240 pixels across, so without it there is almost nothing for the ratio to work',
        'from. `aspect-ratio: 16 / 9` turns that width into a height. And `object-fit:',
        'cover` deals with the fact that the image is 3:2 and the box you have just',
        'defined is 16:9, by filling the box and trimming the rest.',
        '',
        'Note that the `img { height: auto }` rule from page 2 is doing quiet work here: a',
        'real height would beat the aspect-ratio, and `auto` is what leaves the ratio free',
        'to decide.',
      ].join('\n'),
      solution: {
        html: BANNER_HTML,
        css: [
          'main {',
          '  padding: 16px;',
          '}',
          '',
          'img {',
          '  max-width: 100%;',
          '  height: auto;',
          '}',
          '',
          '.banner {',
          '  width: 100%;',
          '  aspect-ratio: 16 / 9;',
          '  object-fit: cover;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-srcset',
      type: 'content',
      title: 'srcset and sizes: sending a smaller file',
      blocks: [
        {
          type: 'text',
          md: [
            'Everything so far has made one image *look* right at every width. There is a',
            'separate problem underneath it, and it is about what gets downloaded.',
            '',
            '`max-width: 100%` on a 4000-pixel photograph gives a phone a perfectly sized',
            'picture after downloading **all four thousand pixels of it** — perhaps two',
            'megabytes, over a mobile connection, to draw 327 pixels. The image is correct',
            'and the page is slow, and no amount of CSS can help, because CSS runs after',
            'the file has been chosen.',
            '',
            '**`srcset` offers the browser a choice of files and lets it pick:**',
            '',
            '```html',
            '<img src="kiln-800.jpg"',
            '     srcset="kiln-400.jpg 400w,',
            '             kiln-800.jpg 800w,',
            '             kiln-1600.jpg 1600w"',
            '     sizes="(min-width: 768px) 50vw, 100vw"',
            '     alt="The kiln yard">',
            '```',
            '',
            'Four attributes, and it is worth taking them one at a time:',
            '',
            '- **`src`** is the fallback, for a browser that does not understand `srcset`.',
            '  Always include it.',
            '- **`srcset`** lists the files you have, each with its real width and a `w`.',
            '  `400w` means "this file is 400 pixels wide". It is a fact about the file,',
            '  not a request.',
            '- **`sizes`** tells the browser how wide the image will be **on the page**,',
            '  as a set of media conditions with a width each, last one as the default.',
            '  Read that example as: "above 768px I will be half the window wide;',
            '  otherwise the whole window".',
            '- **`alt`** is unchanged and still required.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**Why `sizes` is needed, since it looks like duplicated information.** The',
            'browser picks the file before it has read your CSS or laid the page out — that',
            'is the point, it wants to start the download immediately. So at the moment it',
            'has to choose, it genuinely does not know your image will be in a 50% column.',
            '`sizes` is you telling it in advance.',
            '',
            'Get `sizes` wrong and the mechanism quietly works against you: say `100vw`',
            'about an image that is really in a 300px sidebar and every phone downloads the',
            'largest file for nothing. It is the most commonly mis-written attribute in',
            'HTML, and the reason is that it is the one piece of layout information that',
            'has to live in the markup.',
            '',
            'There is a shorter form for the simple case, where you have the same picture at',
            'two pixel densities and it is always the same size on the page:',
            '',
            '```html',
            '<img src="logo.png" srcset="logo.png 1x, logo-2x.png 2x" alt="Fernhill Pottery">',
            '```',
            '',
            '`1x` and `2x` are density descriptors, and no `sizes` is needed because the',
            'size on the page is not in question. This is the form to use for logos and',
            'icons; the `w` form is for photographs.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            '**`srcset` on an `<img>` cannot be previewed or graded in this editor, and',
            'the reason is this editor rather than your code.**',
            '',
            'There are no real image files here. A page in the preview has no address, so',
            '`kiln-800.jpg` has nothing to be relative to, and the three sample pictures',
            'are supplied by the sandbox rewriting each image\'s `srcset` to point at a',
            'built-in drawing.',
            '',
            'Which means the sandbox is using the very attribute this page is about. If you',
            'write your own `srcset` on an `<img>`, it is overwritten before the page is',
            'drawn — so there is nothing to see and nothing a check could honestly read',
            'back.',
            '',
            'So this is the one page in the module with no task of its own. The next two',
            'pages are about `<picture>`, which the sandbox does **not** touch, and that is',
            'where the graded task is: the structure of a `<picture>` is a fact about your',
            'HTML, and a `dom` check can read it exactly as you typed it.',
            '',
            'Outside this editor, `srcset` works and is worth using. It is the single',
            'biggest thing you can do for how fast a page full of photographs feels.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-picture',
      type: 'content',
      title: 'picture and source: a different crop, not just a smaller one',
      blocks: [
        {
          type: 'text',
          md: [
            '`srcset` answers "which size of the same picture". `<picture>` answers a',
            'different question: **which picture.**',
            '',
            'A wide landscape shot of a kiln yard is a good banner on a laptop. On a phone',
            'it is a 60-pixel-tall strip in which nothing is identifiable, and what you',
            'actually want there is a tighter crop — the kiln itself, closer. Those are two',
            'different images, and no amount of scaling turns one into the other. Choosing',
            'between them by width is called **art direction**.',
            '',
            '```html',
            '<picture>',
            '  <source media="(min-width: 768px)" srcset="yard-wide.jpg">',
            '  <source media="(min-width: 400px)" srcset="yard-medium.jpg">',
            '  <img src="yard-close.jpg" alt="The kiln yard on a clear morning">',
            '</picture>',
            '```',
            '',
            'How the browser reads it: **the first `<source>` whose `media` matches wins,**',
            'and if none of them match it uses the `<img>`. So at 1000px the first one is',
            'chosen; at 500px the first fails and the second matches; at 375px neither',
            'matches and the `<img>` is used.',
            '',
            'Three rules about the structure, all of which are easy to get wrong:',
            '',
            '1. **The `<img>` is required.** It is not a fallback for old browsers, it is',
            '   the last option in the list and the thing that actually gets displayed.',
            '   A `<picture>` with no `<img>` in it shows nothing at all.',
            '2. **The `<img>` goes last.** The browser stops at the first match, so an',
            '   `<img>` before the sources would always win.',
            '3. **`alt` goes on the `<img>`,** never on a `<source>`. There is one',
            '   description because there is one image as far as the reader is concerned.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**Order matters and it is the opposite way round from what people expect.**',
            '',
            'Those `media` conditions are `min-width`, and the browser takes the first',
            'match rather than the best one. So they have to be listed **widest first**: at',
            '1000px both `(min-width: 768px)` and `(min-width: 400px)` are true, and',
            'whichever is written first is the one you get.',
            '',
            'Put the narrow one first and the wide image is never used by anybody, at any',
            'width, and nothing will tell you. It is the same source-order lesson as a',
            'stylesheet, with a stricter rule: `<picture>` is first-match-wins rather than',
            'last-declaration-wins.',
            '',
            '**When to use which.** The test is whether the pictures are the same picture:',
            '',
            '| The situation | Use |',
            '| --- | --- |',
            '| One image, several sizes of the same file | `srcset` and `sizes` on an `<img>` |',
            '| Genuinely different crops or images per width | `<picture>` with `<source>`s |',
            '| A logo at 1x and 2x | `srcset` with `1x` and `2x` |',
            '',
            'And `<picture>` can do the same job as `srcset` as well — a `<source>` takes a',
            '`srcset` and a `sizes` of its own, so you can art-direct and offer sizes at',
            'the same time. Start with `srcset` on an `<img>`, which covers most pages, and',
            'reach for `<picture>` when the crop has to change.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A picture with two sources',
          tabs: ['html', 'css'],
          files: {
            html: PICTURE_HTML,
            css: [
              'main {',
              '  padding: 16px;',
              '}',
              '',
              'img {',
              '  max-width: 100%;',
              '  height: auto;',
              '}',
            ].join('\n'),
          },
          caption:
            'Read the structure: two sources widest first, then the img last with the alt on it. What you will see in the preview is the img fallback and not either source, whatever width you press, and the tip below explains why that is this editor and not your markup.',
        },
        {
          type: 'tip',
          md: [
            '**What you will actually see here, and why.**',
            '',
            'The preview shows the `<img>` fallback at every width. The `<source>` elements',
            'are ignored, and that is not a bug in your markup.',
            '',
            'The reason is the one from the last page, from the other side. A `<source>`',
            'points at a file with a `srcset`, and there are no files here — so the sandbox',
            'supplies its sample pictures by rewriting `srcset` on the `<img>`, which is',
            'the only element it touches. The sources keep pointing at names that cannot',
            'resolve, so the picture you see is always the `<img>`.',
            '',
            'The happy consequence is that this is the one responsive-image technique that',
            '**can** be graded properly. The `<source>` elements are left exactly as you',
            'typed them, so a check can read their `media` and `srcset` attributes, count',
            'them, and confirm they are in the right order — which is the part of',
            '`<picture>` people get wrong. The next page does all of that.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-picture-task',
      type: 'task',
      title: 'Build a picture that art-directs',
      required: true,
      prompt: [
        'There is one banner image on this page. Turn it into a `<picture>` that offers',
        'three crops.',
        '',
        'In the **HTML**, wrap the existing `<img>` in a `<picture>` and add two',
        '`<source>` elements above it:',
        '',
        '1. A `<source>` with `media="(min-width: 768px)"` and `srcset="mountain.jpg"`',
        '2. A `<source>` with `media="(min-width: 400px)"` and `srcset="cat.jpg"`',
        '3. The existing `<img src="logo.png">` stays, **last**, keeping its `alt`',
        '',
        'Widest first, because the browser takes the first `media` that matches rather',
        'than the best one. Put the 400px source first and the 768px one would never be',
        'reached at any width.',
        '',
        'Remember from the last page: the preview will show the `<img>` at every width,',
        'because the sources point at file names this editor has no files for. These',
        'checks read the **structure** of your HTML, which is the part that can be',
        'graded, and none of them depends on the window width.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: PICTURE_STARTER_HTML,
        css: [
          'main {',
          '  padding: 16px;',
          '}',
          '',
          'img {',
          '  max-width: 100%;',
          '  height: auto;',
          '}',
        ].join('\n'),
      },
      checks: [
        {
          type: 'dom',
          selector: 'picture',
          count: 1,
          message:
            'There is no picture element. It goes around the outside: a picture opens before the first source and closes after the img.',
        },
        {
          type: 'dom',
          selector: 'picture > source',
          count: 2,
          message:
            'There are not two source elements directly inside the picture. Each one is a single self-contained tag with a media and a srcset on it, and both go above the img.',
        },
        {
          type: 'dom',
          selector: 'source',
          attr: 'media',
          attrValue: 'min-width: 768px',
          count: 1,
          message:
            'No source has media="(min-width: 768px)". That is the condition for the widest crop, and it is the one that has to be listed first.',
        },
        {
          type: 'dom',
          selector: 'source',
          attr: 'media',
          attrValue: 'min-width: 400px',
          count: 1,
          message:
            'No source has media="(min-width: 400px)". That is the middle crop, for anything from a large phone upwards.',
        },
        {
          type: 'dom',
          selector: 'source[media="(min-width: 768px)"]',
          attr: 'srcset',
          attrValue: 'mountain.jpg',
          count: 1,
          message:
            'The 768px source has no srcset="mountain.jpg". A source names its file with srcset rather than with src, which is the attribute people reach for out of habit.',
        },
        {
          type: 'dom',
          selector: 'source[media="(min-width: 400px)"]',
          attr: 'srcset',
          attrValue: 'cat.jpg',
          count: 1,
          message:
            'The 400px source has no srcset="cat.jpg".',
        },
        {
          // Order, which is the thing people get wrong and which nothing else
          // can see. `source + source` matches the SECOND of an adjacent pair,
          // so this says "the 400px one comes after another source".
          type: 'dom',
          selector: 'source[media="(min-width: 768px)"] + source[media="(min-width: 400px)"]',
          count: 1,
          message:
            'The two sources are in the wrong order: the 400px one has to come after the 768px one. The browser takes the first media condition that matches, not the best one, so at 1000px wide both are true and whichever is written first wins. Narrow-first means the wide crop is never used by anybody.',
        },
        {
          type: 'dom',
          selector: 'picture > img',
          count: 1,
          message:
            'There is no img directly inside the picture. The img is required and it is not just a fallback for old browsers: it is the last option in the list and the element that actually gets displayed.',
        },
        {
          // The img has to be LAST, or it wins over every source.
          type: 'dom',
          selector: 'picture > source + img',
          count: 1,
          message:
            'The img is not after the sources. The browser stops at the first thing that matches, so an img written above them would always win and the sources would never be reached.',
        },
        {
          type: 'dom',
          selector: 'picture > img',
          attr: 'alt',
          attrNonEmpty: true,
          count: 1,
          message:
            'The img inside the picture has lost its alt text. The alt goes on the img and never on a source: there is one description, because as far as the reader is concerned there is one image.',
        },
        {
          type: 'dom',
          selector: 'source[alt]',
          count: 0,
          message:
            'One of the source elements has an alt attribute, where it does nothing. The alt belongs on the img.',
        },
      ],
      hint: [
        'The HTML, in full:',
        '',
        '```html',
        '<main>',
        '  <picture>',
        '    <source media="(min-width: 768px)" srcset="mountain.jpg">',
        '    <source media="(min-width: 400px)" srcset="cat.jpg">',
        '    <img class="banner" src="logo.png" alt="The kiln yard on a clear morning">',
        '  </picture>',
        '  <h2>Spring kiln opening</h2>',
        '</main>',
        '```',
        '',
        'Four things to get right, and they are the four things everybody gets wrong.',
        '',
        '**`srcset`, not `src`,** on a `<source>`. **Widest first,** because the first',
        'matching `media` wins rather than the best one. **The `<img>` last,** because it',
        'is the end of that same list. And **the `alt` on the `<img>`,** which is the one',
        'element a reader has.',
        '',
        'A `<source>` is a single self-closing tag with no closing partner, like `<img>`',
        'and `<br>`.',
      ].join('\n'),
      solution: {
        html: PICTURE_HTML,
        css: [
          'main {',
          '  padding: 16px;',
          '}',
          '',
          'img {',
          '  max-width: 100%;',
          '  height: auto;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-which-approach',
      type: 'content',
      title: 'Which of these do you actually need',
      blocks: [
        {
          type: 'text',
          md: [
            'Five techniques in one section is a lot, and they are not all equally',
            'important. In rough order of how often you will reach for them:',
            '',
            '| | Use it | How often |',
            '| --- | --- | --- |',
            '| `max-width: 100%` with `height: auto` | on `img`, once, in every stylesheet | always |',
            '| `object-fit: cover` | whenever images share a fixed-size box | often |',
            '| `aspect-ratio` | whenever a box must hold its shape | often |',
            '| `srcset` and `sizes` | on photographs, for the download size | when speed matters |',
            '| `<picture>` with `<source>` | when the crop itself has to change | rarely |',
            '',
            'If you only ever write the first line of that table you have fixed the most',
            'common cause of a page that scrolls sideways, and you have fixed it for every',
            'image on the site at once. Start there.',
            '',
            '`<picture>` is last for a reason. It is the most markup, it has the most ways',
            'to get it wrong, and it solves a problem most pages do not have: a photograph',
            'that is a different *photograph* at a different width. Reach for it when the',
            'wide crop is genuinely unusable narrow, and not before.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**Two things that are not images and behave like them.**',
            '',
            'An `iframe` element — an embedded map, or a video from somewhere else — has the',
            'same problem for the same reason: it comes with a size of its own, in pixels,',
            'and it does not care about your layout. The same tools work:',
            '',
            '```css',
            '.embed {',
            '  width: 100%;',
            '  aspect-ratio: 16 / 9;',
            '}',
            '```',
            '',
            'Which is the most useful thing `aspect-ratio` does, and the thing the old',
            '`padding-bottom: 56.25%` trick existed for. 56.25 is 9 divided by 16, if you',
            'have ever wondered where that number came from.',
            '',
            'A `video` element is the same, plus one extra: it takes `width` and `height`',
            'attributes and `object-fit` exactly as an image does, so a video in a fixed box',
            'is cropped by `object-fit: cover` in the same way.',
            '',
            'Neither element is in this course — there is nothing in the sandbox for either',
            'of them to load — but the pattern transfers unchanged, and "it is probably',
            '`width: 100%` and an `aspect-ratio`" is the right first guess for anything that',
            'arrives with a size of its own.',
          ].join('\n'),
        },
        {
          type: 'tip',
          md: [
            'One thing this section has not changed: **every image still needs `alt`',
            'text**, from Module 1. Responsive images add attributes and none of them',
            'replaces it.',
            '',
            'Two reminders that are easy to forget once the markup gets longer. On a',
            '`<picture>`, the `alt` goes on the `<img>` and on none of the `<source>`s. And',
            'a purely decorative image takes `alt=""` — an empty alt, which tells a screen',
            'reader to skip it. Leaving the attribute off entirely is different and worse:',
            'it makes the reader listen to a file name.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 12
    {
      id: 'p12-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: responsive images and media',
      required: true,
      questions: [
        {
          q: 'In a `<picture>`, which `<source>` does the browser use?',
          options: [
            'The one whose `media` best matches the window.',
            'The first one whose `media` matches, reading top to bottom.',
            'The last one whose `media` matches.',
            'The smallest file.',
          ],
          answerIndex: 1,
          explanation:
            'First match wins, which is why the sources have to be listed widest first. At 1000px wide both `(min-width: 768px)` and `(min-width: 400px)` are true, so whichever is written above the other is the one you get — and narrow-first means the wide crop is never used by anybody, at any width, with nothing to tell you.',
        },
        {
          q: 'What is the `<img>` inside a `<picture>` for?',
          options: [
            'Nothing — it is only there for browsers that do not support `<picture>`.',
            'It is the last option in the list and the element that actually gets displayed.',
            'It sets the size the sources are scaled to.',
            'It is optional.',
          ],
          answerIndex: 1,
          explanation:
            'It is required, and a `<picture>` with no `<img>` in it displays nothing at all. It is the end of the same list the sources are in, which is also why it goes last and why the `alt` lives on it: there is one image as far as the reader is concerned.',
        },
        {
          q: 'What does the `sizes` attribute tell the browser?',
          options: [
            'How big each file in `srcset` is.',
            'How wide the image will be on the page, so the file can be chosen before the CSS is read.',
            'The maximum width the image may be displayed at.',
            'Which breakpoints the stylesheet uses.',
          ],
          answerIndex: 1,
          explanation:
            'The browser picks the file before it has read your CSS or laid the page out, so at that moment it does not know your image is in a 50% column. `sizes` is you telling it in advance. The `w` descriptors inside `srcset` are the ones stating how big each file is, and those are facts about the files rather than requests.',
        },
        {
          q: 'You set `aspect-ratio: 16 / 9` on an image and nothing happens. What is the most likely reason?',
          options: [
            '`aspect-ratio` does not work on images.',
            'It has a height — from CSS or from a `height` attribute — and a real height beats a ratio.',
            'It needs `object-fit` to work at all.',
            'The ratio has to be written as a decimal.',
          ],
          answerIndex: 1,
          explanation:
            'A real height is more specific than a rule for working one out, so it wins — and a `height="800"` attribute in the HTML counts. `height: auto` is what leaves the ratio free to decide. `object-fit: cover` is a near-certain companion but it affects the picture inside the box, not the shape of the box.',
        },
        {
          q: 'Which single rule fixes the most common cause of a page that scrolls sideways?',
          options: [
            '`body { overflow-x: hidden }`',
            '`img { max-width: 100%; height: auto }`',
            '`<picture>` with three sources',
            '`img { width: 100% }`',
          ],
          answerIndex: 1,
          explanation:
            'Two declarations on the img element, once, covering every image on the site. The first option hides the symptom and makes the content unreachable, `<picture>` solves a problem most pages do not have, and `width: 100%` fixes photographs while blowing every logo and icon up to the full width of its column.',
        },
      ],
    },
  ],
};

export default section;
