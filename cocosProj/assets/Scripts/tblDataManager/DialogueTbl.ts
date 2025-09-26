import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class DialogueTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**用途*/
	public using :string;
	/**触发条件*/
	public TriggerCondition :number[]=[];
	/**触发事件*/
	public TriggerEvent :string;
	/**结束引导*/
	public Guide :number[]=[];
	/**人数*/
	public Count :number;
	/**角色id*/
	public RoleId :number[]=[];
	/**角色图片*/
	public Images :string[]=[];
	/**内容*/
	public Content :string[]=[];
	/**内容*/
	public text :string[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.using=strs[1];
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.TriggerCondition.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.TriggerEvent=strs[3];
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Guide.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			this.Count=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RoleId.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Images.push(ss[i]);
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Content.push(ss[i]);
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text.push(ss[i]);
			}
		}
	}


	public create():DialogueTbl
	{
		return new DialogueTbl();
	}
}