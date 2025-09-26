import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class PackRuleTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**备注*/
	public Tip :string;
	/**标记*/
	public RuleCode :number;
	/**触发事件*/
	public TriggerEvent :string[]=[];
	/**触发条件判断*/
	public TriggerPredicate :string[]=[];
	/**玩家充值档位*/
	public playerClass :number[]=[];
	/**充值档位推送的礼包id*/
	public packageId :number[]=[];
	/**持续时间(小时)*/
	public duration :number;
	/**推送次数限制*/
	public limit :number;
	/**礼包组（存在同一礼包组未过期时规则不推送）*/
	public group :number;
	/**主界面入口图标*/
	public entranceImg :string;
	/**礼包标题图片资源*/
	public titleImg :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Tip=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.RuleCode=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.TriggerEvent.push(ss[i]);
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.TriggerPredicate.push(ss[i]);
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.playerClass.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.packageId.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			this.duration=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.limit=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.group=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.entranceImg=strs[10];
		}
		
		if(str[11]!=null)
		{
			this.titleImg=strs[11];
		}
	}


	public create():PackRuleTbl
	{
		return new PackRuleTbl();
	}
}