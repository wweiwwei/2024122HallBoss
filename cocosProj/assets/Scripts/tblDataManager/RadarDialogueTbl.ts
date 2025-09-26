import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarDialogueTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**角色动画资源*/
	public img :string;
	/**播放的动画*/
	public animation :number;
	/**角色名*/
	public roleName :string;
	/**角色名*/
	public text1 :string;
	/**对话内容*/
	public text :string;
	/**对话内容*/
	public text2 :string;
	/**作为初始对话的权重*/
	public beginWeight :number;
	/**选项1*/
	public option1 :string[]=[];
	/**选项1*/
	public text3 :string[]=[];
	/**选项2*/
	public option2 :string[]=[];
	/**选项2*/
	public text4 :string[]=[];
	/**对话奖励(结局奖励)*/
	public rewards :number;
	/**是否对话结束*/
	public isEnd :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.img=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.animation=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.roleName=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text1=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.text=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.text2=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.beginWeight=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.option1.push(ss[i]);
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text3.push(ss[i]);
			}
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.option2.push(ss[i]);
			}
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text4.push(ss[i]);
			}
		}
		
		if(str[12]!=null)
		{
			this.rewards=parseInt(strs[12]);
		}
		
		if(str[13]!=null)
		{
			this.isEnd=parseInt(strs[13]);
		}
	}


	public create():RadarDialogueTbl
	{
		return new RadarDialogueTbl();
	}
}