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
        const mapUrlAttrs = parser.makeMap('action,formaction,href,src,xlink:href');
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
                else if (mapUrlAttrs[attrName] === true) {
                    if (/^\s*javascript:/i.test(attr.value)) {
                        reporter.warn(`Inline script [ ${attr.raw} ] cannot be used.`, event.line, col + attr.index, this, attr.raw);
                    }
                }
            }
        });
    },
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5saW5lLXNjcmlwdC1kaXNhYmxlZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL3J1bGVzL2lubGluZS1zY3JpcHQtZGlzYWJsZWQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFFQSxrQkFBZTtJQUNiLEVBQUUsRUFBRSx3QkFBd0I7SUFDNUIsV0FBVyxFQUFFLCtCQUErQjtJQUM1QyxJQUFJLENBQUMsTUFBTSxFQUFFLFFBQVE7UUFNbkIsTUFBTSxTQUFTLEdBQUcsTUFBTSxDQUFDLE9BQU8sQ0FDOUIsMkZBQTJGO1lBQ3pGLHNHQUFzRztZQUN0Ryw0RkFBNEY7WUFDNUYsc0VBQXNFO1lBQ3RFLDhGQUE4RjtZQUM5RixtRkFBbUY7WUFDbkYsa0dBQWtHO1lBQ2xHLGtGQUFrRjtZQUNsRixnRkFBZ0Y7WUFDaEYseUZBQXlGO1lBQ3pGLHdGQUF3RjtZQUN4RixzRkFBc0Y7WUFDdEYsOEZBQThGO1lBQzlGLDhEQUE4RDtZQUM5RCwrREFBK0Q7WUFDL0QsNkZBQTZGO1lBQzdGLDZGQUE2RixDQUNoRyxDQUFBO1FBRUQsTUFBTSxXQUFXLEdBQUcsTUFBTSxDQUFDLE9BQU8sQ0FBQyx1Q0FBdUMsQ0FBQyxDQUFBO1FBRTNFLE1BQU0sQ0FBQyxXQUFXLENBQUMsVUFBVSxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUU7WUFDdkMsTUFBTSxLQUFLLEdBQUcsS0FBSyxDQUFDLEtBQUssQ0FBQTtZQUN6QixJQUFJLElBQUksQ0FBQTtZQUNSLE1BQU0sR0FBRyxHQUFHLEtBQUssQ0FBQyxHQUFHLEdBQUcsS0FBSyxDQUFDLE9BQU8sQ0FBQyxNQUFNLEdBQUcsQ0FBQyxDQUFBO1lBQ2hELElBQUksUUFBUSxDQUFBO1lBRVosS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLEtBQUssQ0FBQyxNQUFNLEVBQUUsQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEVBQUUsRUFBRSxDQUFDO2dCQUM3QyxJQUFJLEdBQUcsS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFBO2dCQUNmLFFBQVEsR0FBRyxJQUFJLENBQUMsSUFBSSxDQUFDLFdBQVcsRUFBRSxDQUFBO2dCQUVsQyxJQUFJLEtBQUssQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLElBQUksU0FBUyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxJQUFJLEVBQUUsQ0FBQztvQkFDbEUsUUFBUSxDQUFDLElBQUksQ0FDWCxtQkFBbUIsSUFBSSxDQUFDLEdBQUcsb0JBQW9CLEVBQy9DLEtBQUssQ0FBQyxJQUFJLEVBQ1YsR0FBRyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQ2hCLElBQUksRUFDSixJQUFJLENBQUMsR0FBRyxDQUNULENBQUE7Z0JBQ0gsQ0FBQztxQkFBTSxJQUFJLFdBQVcsQ0FBQyxRQUFRLENBQUMsS0FBSyxJQUFJLEVBQUUsQ0FBQztvQkFDMUMsSUFBSSxrQkFBa0IsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUM7d0JBQ3hDLFFBQVEsQ0FBQyxJQUFJLENBQ1gsbUJBQW1CLElBQUksQ0FBQyxHQUFHLG9CQUFvQixFQUMvQyxLQUFLLENBQUMsSUFBSSxFQUNWLEdBQUcsR0FBRyxJQUFJLENBQUMsS0FBSyxFQUNoQixJQUFJLEVBQ0osSUFBSSxDQUFDLEdBQUcsQ0FDVCxDQUFBO29CQUNILENBQUM7Z0JBQ0gsQ0FBQztZQUNILENBQUM7UUFDSCxDQUFDLENBQUMsQ0FBQTtJQUNKLENBQUM7Q0FDTSxDQUFBIn0=