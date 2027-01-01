"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = {
    id: 'head-script-disabled',
    description: 'The <script> tag cannot be used in a <head> tag.',
    init(parser, reporter, options) {
        const reScript = /^(text\/javascript|application\/javascript)$/i;
        let isInHead = false;
        const stopListening = () => {
            parser.removeListener('tagstart', onTagStart);
            parser.removeListener('tagend', onTagEnd);
        };
        const onTagStart = (event) => {
            const mapAttrs = parser.getMapAttrs(event.attrs);
            const type = mapAttrs.type;
            const defer = mapAttrs.defer;
            const tagName = event.tagName.toLowerCase();
            if (tagName === 'head') {
                isInHead = true;
            }
            else if (tagName === 'body') {
                stopListening();
                return;
            }
            if (isInHead === true && tagName === 'script') {
                const isModule = type === 'module';
                const isDeferred = defer !== undefined;
                const isAsync = mapAttrs.async !== undefined;
                const isExecutableScript = !type || reScript.test(type) === true || isModule;
                if (isExecutableScript) {
                    if (options === 'allow-non-blocking') {
                        if (!isModule && !isDeferred && !isAsync) {
                            reporter.warn('The <script> tag cannot be used in a <head> tag unless it has type="module", defer, or async attribute.', event.line, event.col, this, event.raw);
                        }
                    }
                    else {
                        reporter.warn('The <script> tag cannot be used in a <head> tag.', event.line, event.col, this, event.raw);
                    }
                }
            }
        };
        const onTagEnd = (event) => {
            if (event.tagName.toLowerCase() === 'head') {
                stopListening();
            }
        };
        parser.addListener('tagstart', onTagStart);
        parser.addListener('tagend', onTagEnd);
    },
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaGVhZC1zY3JpcHQtZGlzYWJsZWQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi9zcmMvY29yZS9ydWxlcy9oZWFkLXNjcmlwdC1kaXNhYmxlZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUdBLGtCQUFlO0lBQ2IsRUFBRSxFQUFFLHNCQUFzQjtJQUMxQixXQUFXLEVBQUUsa0RBQWtEO0lBQy9ELElBQUksQ0FBQyxNQUFNLEVBQUUsUUFBUSxFQUFFLE9BQU87UUFDNUIsTUFBTSxRQUFRLEdBQUcsK0NBQStDLENBQUE7UUFDaEUsSUFBSSxRQUFRLEdBQUcsS0FBSyxDQUFBO1FBRXBCLE1BQU0sYUFBYSxHQUFHLEdBQUcsRUFBRTtZQUN6QixNQUFNLENBQUMsY0FBYyxDQUFDLFVBQVUsRUFBRSxVQUFVLENBQUMsQ0FBQTtZQUM3QyxNQUFNLENBQUMsY0FBYyxDQUFDLFFBQVEsRUFBRSxRQUFRLENBQUMsQ0FBQTtRQUMzQyxDQUFDLENBQUE7UUFFRCxNQUFNLFVBQVUsR0FBYSxDQUFDLEtBQUssRUFBRSxFQUFFO1lBQ3JDLE1BQU0sUUFBUSxHQUFHLE1BQU0sQ0FBQyxXQUFXLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFBO1lBQ2hELE1BQU0sSUFBSSxHQUFHLFFBQVEsQ0FBQyxJQUFJLENBQUE7WUFDMUIsTUFBTSxLQUFLLEdBQUcsUUFBUSxDQUFDLEtBQUssQ0FBQTtZQUM1QixNQUFNLE9BQU8sR0FBRyxLQUFLLENBQUMsT0FBTyxDQUFDLFdBQVcsRUFBRSxDQUFBO1lBRTNDLElBQUksT0FBTyxLQUFLLE1BQU0sRUFBRSxDQUFDO2dCQUN2QixRQUFRLEdBQUcsSUFBSSxDQUFBO1lBQ2pCLENBQUM7aUJBQU0sSUFBSSxPQUFPLEtBQUssTUFBTSxFQUFFLENBQUM7Z0JBRTlCLGFBQWEsRUFBRSxDQUFBO2dCQUNmLE9BQU07WUFDUixDQUFDO1lBRUQsSUFBSSxRQUFRLEtBQUssSUFBSSxJQUFJLE9BQU8sS0FBSyxRQUFRLEVBQUUsQ0FBQztnQkFFOUMsTUFBTSxRQUFRLEdBQUcsSUFBSSxLQUFLLFFBQVEsQ0FBQTtnQkFHbEMsTUFBTSxVQUFVLEdBQUcsS0FBSyxLQUFLLFNBQVMsQ0FBQTtnQkFHdEMsTUFBTSxPQUFPLEdBQUcsUUFBUSxDQUFDLEtBQUssS0FBSyxTQUFTLENBQUE7Z0JBRzVDLE1BQU0sa0JBQWtCLEdBQ3RCLENBQUMsSUFBSSxJQUFJLFFBQVEsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLEtBQUssSUFBSSxJQUFJLFFBQVEsQ0FBQTtnQkFFbkQsSUFBSSxrQkFBa0IsRUFBRSxDQUFDO29CQUV2QixJQUFJLE9BQU8sS0FBSyxvQkFBb0IsRUFBRSxDQUFDO3dCQUVyQyxJQUFJLENBQUMsUUFBUSxJQUFJLENBQUMsVUFBVSxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7NEJBQ3pDLFFBQVEsQ0FBQyxJQUFJLENBQ1gseUdBQXlHLEVBQ3pHLEtBQUssQ0FBQyxJQUFJLEVBQ1YsS0FBSyxDQUFDLEdBQUcsRUFDVCxJQUFJLEVBQ0osS0FBSyxDQUFDLEdBQUcsQ0FDVixDQUFBO3dCQUNILENBQUM7b0JBQ0gsQ0FBQzt5QkFBTSxDQUFDO3dCQUVOLFFBQVEsQ0FBQyxJQUFJLENBQ1gsa0RBQWtELEVBQ2xELEtBQUssQ0FBQyxJQUFJLEVBQ1YsS0FBSyxDQUFDLEdBQUcsRUFDVCxJQUFJLEVBQ0osS0FBSyxDQUFDLEdBQUcsQ0FDVixDQUFBO29CQUNILENBQUM7Z0JBQ0gsQ0FBQztZQUNILENBQUM7UUFDSCxDQUFDLENBQUE7UUFFRCxNQUFNLFFBQVEsR0FBYSxDQUFDLEtBQUssRUFBRSxFQUFFO1lBQ25DLElBQUksS0FBSyxDQUFDLE9BQU8sQ0FBQyxXQUFXLEVBQUUsS0FBSyxNQUFNLEVBQUUsQ0FBQztnQkFDM0MsYUFBYSxFQUFFLENBQUE7WUFDakIsQ0FBQztRQUNILENBQUMsQ0FBQTtRQUVELE1BQU0sQ0FBQyxXQUFXLENBQUMsVUFBVSxFQUFFLFVBQVUsQ0FBQyxDQUFBO1FBQzFDLE1BQU0sQ0FBQyxXQUFXLENBQUMsUUFBUSxFQUFFLFFBQVEsQ0FBQyxDQUFBO0lBQ3hDLENBQUM7Q0FDTSxDQUFBIn0=