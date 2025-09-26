import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RuleTextTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**规则*/
	public config :string[]=[];
	/**规则*/
	public text :string[]=[];
	/**备注*/
	public tip :string;
	/**装配字段名*/
	public field :string;
	/**页数*/
	public page :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			
			var ss :string[] = strs[1].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.config.push(ss[i]);
			}
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text.push(ss[i]);
			}
		}
		
		if(str[3]!=null)
		{
			this.tip=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.field=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.page=parseInt(strs[5]);
		}
	}


	public create():RuleTextTbl
	{
		return new RuleTextTbl();
	}
}