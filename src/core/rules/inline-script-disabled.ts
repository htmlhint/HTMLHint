import { Rule } from '../types'

export default {
  id: 'inline-script-disabled',
  description: 'Inline script cannot be used.',
  init(parser, reporter) {
    // The names of event handler attributes without "on". Most of them are in the
    // HTML standard or in other web standards such as Pointer Events:
    // https://html.spec.whatwg.org/multipage/indices.html#ix-event-handlers
    // Non-standard names like beforecopy, mousewheel, search or
    // webkitfullscreenchange are here because Chromium still runs them.
    const mapEvents = parser.makeMap(
      'abort,afterprint,animationcancel,animationend,animationiteration,animationstart,auxclick,' +
        'beforecopy,beforecut,beforeinput,beforematch,beforepaste,beforeprint,beforetoggle,beforeunload,blur,' +
        'cancel,canplay,canplaythrough,change,click,close,command,contentvisibilityautostatechange,' +
        'contextlost,contextmenu,contextrestored,copy,cuechange,cut,dblclick,' +
        'drag,dragend,dragenter,dragleave,dragover,dragstart,drop,durationchange,emptied,ended,error,' +
        'focus,formdata,gotpointercapture,hashchange,input,invalid,keydown,keypress,keyup,' +
        'languagechange,load,loadeddata,loadedmetadata,loadstart,lostpointercapture,message,messageerror,' +
        'mousedown,mouseenter,mouseleave,mousemove,mouseout,mouseover,mouseup,mousewheel,' +
        'offline,online,pagehide,pagereveal,pageshow,pageswap,paste,pause,play,playing,' +
        'pointercancel,pointerdown,pointerenter,pointerleave,pointermove,pointerout,pointerover,' +
        'pointerrawupdate,pointerup,popstate,progress,ratechange,rejectionhandled,reset,resize,' +
        'scroll,scrollend,scrollsnapchange,scrollsnapchanging,search,securitypolicyviolation,' +
        'seeked,seeking,select,selectionchange,selectstart,slotchange,stalled,storage,submit,suspend,' +
        'timeupdate,toggle,touchcancel,touchend,touchmove,touchstart,' +
        'transitioncancel,transitionend,transitionrun,transitionstart,' +
        'unhandledrejection,unload,volumechange,waiting,webkitanimationend,webkitanimationiteration,' +
        'webkitanimationstart,webkitfullscreenchange,webkitfullscreenerror,webkittransitionend,wheel'
    )
    // Attributes with a URL that browsers can run as a script
    const mapUrlAttrs = parser.makeMap('action,formaction,href,src,xlink:href')

    parser.addListener('tagstart', (event) => {
      const attrs = event.attrs
      let attr
      const col = event.col + event.tagName.length + 1
      let attrName

      for (let i = 0, l = attrs.length; i < l; i++) {
        attr = attrs[i]
        attrName = attr.name.toLowerCase()

        if (/^on/.test(attrName) && mapEvents[attrName.slice(2)] === true) {
          reporter.warn(
            `Inline script [ ${attr.raw} ] cannot be used.`,
            event.line,
            col + attr.index,
            this,
            attr.raw
          )
        } else if (mapUrlAttrs[attrName] === true) {
          if (/^\s*javascript:/i.test(attr.value)) {
            reporter.warn(
              `Inline script [ ${attr.raw} ] cannot be used.`,
              event.line,
              col + attr.index,
              this,
              attr.raw
            )
          }
        }
      }
    })
  },
} as Rule
