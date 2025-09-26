import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarOrderTextTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**动画资源*/
	public img :string;
	/**角色名*/
	public title :string;
	/**角色名*/
	public text1 :string;
	/**文本*/
	public text :string;
	/**文本*/
	public text2 :string;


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
			this.title=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.text1=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.text2=strs[5];
		}
	}


	public create():RadarOrderTextTbl
	{
		return new RadarOrderTextTbl();
	}
}