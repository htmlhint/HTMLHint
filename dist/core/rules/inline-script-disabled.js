"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = {
    id: 'inline-script-disabled',
    description: 'Inline script cannot be used.',
    init(parser, reporter) {
        const mapEvents = parser.makeMap('abort,afterprint,animationcancel,animationend,animationiteration,animationstart,auxclick,' +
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
            'webkitanimationstart,webkitfullscreenchange,webkitfullscreenerror,webkittransitionend,wheel');
        parser.addListener('tagstart', (event) => {
            const attrs = event.attrs;
            let attr;
            const col = event.col + event.tagName.length + 1;
            let attrName;
            for (let i = 0, l = attrs.length; i < l; i++) {
                attr = attrs[i];
                attrName = attr.name.toLowerCase();
                if (/^on/.test(attrName) && mapEvents[attrName.slice(2)] === true) {
                    reporter.warn(`Inline script [ ${attr.raw} ] cannot be used.`, event.line, col + attr.index, this, attr.raw);
                }
                else if (attrName === 'src' || attrName === 'href') {
                    if (/^\s*javascript:/i.test(attr.value)) {
                        reporter.warn(`Inline script [ ${attr.raw} ] cannot be used.`, event.line, col + attr.index, this, attr.raw);
                    }
                }
            }
        });
    },
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5saW5lLXNjcmlwdC1kaXNhYmxlZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL3J1bGVzL2lubGluZS1zY3JpcHQtZGlzYWJsZWQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFFQSxrQkFBZTtJQUNiLEVBQUUsRUFBRSx3QkFBd0I7SUFDNUIsV0FBVyxFQUFFLCtCQUErQjtJQUM1QyxJQUFJLENBQUMsTUFBTSxFQUFFLFFBQVE7UUFNbkIsTUFBTSxTQUFTLEdBQUcsTUFBTSxDQUFDLE9BQU8sQ0FDOUIsMkZBQTJGO1lBQ3pGLHNHQUFzRztZQUN0Ryw0RkFBNEY7WUFDNUYsc0VBQXNFO1lBQ3RFLDhGQUE4RjtZQUM5RixtRkFBbUY7WUFDbkYsa0dBQWtHO1lBQ2xHLGtGQUFrRjtZQUNsRixnRkFBZ0Y7WUFDaEYseUZBQXlGO1lBQ3pGLHdGQUF3RjtZQUN4RixzRkFBc0Y7WUFDdEYsOEZBQThGO1lBQzlGLDhEQUE4RDtZQUM5RCwrREFBK0Q7WUFDL0QsNkZBQTZGO1lBQzdGLDZGQUE2RixDQUNoRyxDQUFBO1FBRUQsTUFBTSxDQUFDLFdBQVcsQ0FBQyxVQUFVLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRTtZQUN2QyxNQUFNLEtBQUssR0FBRyxLQUFLLENBQUMsS0FBSyxDQUFBO1lBQ3pCLElBQUksSUFBSSxDQUFBO1lBQ1IsTUFBTSxHQUFHLEdBQUcsS0FBSyxDQUFDLEdBQUcsR0FBRyxLQUFLLENBQUMsT0FBTyxDQUFDLE1BQU0sR0FBRyxDQUFDLENBQUE7WUFDaEQsSUFBSSxRQUFRLENBQUE7WUFFWixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsS0FBSyxDQUFDLE1BQU0sRUFBRSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsRUFBRSxFQUFFLENBQUM7Z0JBQzdDLElBQUksR0FBRyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUE7Z0JBQ2YsUUFBUSxHQUFHLElBQUksQ0FBQyxJQUFJLENBQUMsV0FBVyxFQUFFLENBQUE7Z0JBRWxDLElBQUksS0FBSyxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsSUFBSSxTQUFTLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLElBQUksRUFBRSxDQUFDO29CQUNsRSxRQUFRLENBQUMsSUFBSSxDQUNYLG1CQUFtQixJQUFJLENBQUMsR0FBRyxvQkFBb0IsRUFDL0MsS0FBSyxDQUFDLElBQUksRUFDVixHQUFHLEdBQUcsSUFBSSxDQUFDLEtBQUssRUFDaEIsSUFBSSxFQUNKLElBQUksQ0FBQyxHQUFHLENBQ1QsQ0FBQTtnQkFDSCxDQUFDO3FCQUFNLElBQUksUUFBUSxLQUFLLEtBQUssSUFBSSxRQUFRLEtBQUssTUFBTSxFQUFFLENBQUM7b0JBQ3JELElBQUksa0JBQWtCLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDO3dCQUN4QyxRQUFRLENBQUMsSUFBSSxDQUNYLG1CQUFtQixJQUFJLENBQUMsR0FBRyxvQkFBb0IsRUFDL0MsS0FBSyxDQUFDLElBQUksRUFDVixHQUFHLEdBQUcsSUFBSSxDQUFDLEtBQUssRUFDaEIsSUFBSSxFQUNKLElBQUksQ0FBQyxHQUFHLENBQ1QsQ0FBQTtvQkFDSCxDQUFDO2dCQUNILENBQUM7WUFDSCxDQUFDO1FBQ0gsQ0FBQyxDQUFDLENBQUE7SUFDSixDQUFDO0NBQ00sQ0FBQSJ9